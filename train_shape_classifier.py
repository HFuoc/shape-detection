import argparse
from pathlib import Path
from typing import Dict, List, Tuple

import numpy as np
from PIL import Image
import torch
from torch import nn
from torch.utils.data import DataLoader, Dataset, random_split

LABELS = ['Circle', 'Square', 'Triangle']
IMAGE_SIZE = 200
VALID_EXTENSIONS = {'.png', '.jpg', '.jpeg', '.bmp', '.gif'}


def get_resample_method():
    return Image.Resampling.LANCZOS if hasattr(Image, 'Resampling') else Image.LANCZOS


class ShapeImageDataset(Dataset):
    def __init__(self, dataset_dir: Path, labels: List[str], image_size: int) -> None:
        self.image_size = image_size
        self.class_to_idx = {label: idx for idx, label in enumerate(labels)}
        self.samples: List[Tuple[Path, int]] = []

        for path in dataset_dir.rglob('*'):
            if not path.is_file() or path.suffix.lower() not in VALID_EXTENSIONS:
                continue

            label = path.parent.name if path.parent != dataset_dir else path.name.split('_')[0]
            if label not in self.class_to_idx:
                continue

            self.samples.append((path, self.class_to_idx[label]))

        if not self.samples:
            raise RuntimeError(
                f'No images found for labels {labels}. Check dataset layout and file prefixes.'
            )

        self.samples.sort(key=lambda x: x[0].name)

    def __len__(self) -> int:
        return len(self.samples)

    def __getitem__(self, index: int) -> Tuple[torch.Tensor, int]:
        image_path, label = self.samples[index]
        image = Image.open(image_path).convert('L')
        image = image.resize((self.image_size, self.image_size), get_resample_method())
        array = np.asarray(image, dtype=np.float32) / 255.0
        tensor = torch.from_numpy(array).unsqueeze(0)
        return tensor, label


class ShapeClassifier(nn.Module):
    def __init__(self, num_classes: int) -> None:
        super().__init__()
        self.feature_extractor = nn.Sequential(
            nn.Conv2d(1, 16, kernel_size=3, padding=1),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(2),
            nn.Conv2d(16, 32, kernel_size=3, padding=1),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(2),
            nn.Conv2d(32, 64, kernel_size=3, padding=1),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(2),
        )
        self.classifier = nn.Sequential(
            nn.Flatten(),
            nn.Linear(64 * 25 * 25, 128),
            nn.ReLU(inplace=True),
            nn.Dropout(0.3),
            nn.Linear(128, num_classes),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        x = self.feature_extractor(x)
        return self.classifier(x)


def create_data_loaders(
    dataset: Dataset,
    validation_split: float,
    batch_size: int,
) -> Tuple[DataLoader, DataLoader]:
    validation_count = int(len(dataset) * validation_split)
    train_count = len(dataset) - validation_count
    if train_count < 1 or validation_count < 1:
        raise ValueError('Dataset too small for requested validation split.')

    train_dataset, val_dataset = random_split(
        dataset,
        [train_count, validation_count],
        generator=torch.Generator().manual_seed(42),
    )

    return (
        DataLoader(train_dataset, batch_size=batch_size, shuffle=True, num_workers=0),
        DataLoader(val_dataset, batch_size=batch_size, shuffle=False, num_workers=0),
    )


def train_epoch(
    model: nn.Module,
    loader: DataLoader,
    criterion: nn.Module,
    optimizer: torch.optim.Optimizer,
    device: torch.device,
) -> Tuple[float, float]:
    model.train()
    running_loss = 0.0
    correct = 0
    total = 0

    for images, labels in loader:
        images = images.to(device)
        labels = labels.to(device)

        optimizer.zero_grad()
        outputs = model(images)
        loss = criterion(outputs, labels)
        loss.backward()
        optimizer.step()

        running_loss += loss.item() * images.size(0)
        total += images.size(0)
        correct += (outputs.argmax(dim=1) == labels).sum().item()

    return running_loss / total, correct / total


def evaluate(
    model: nn.Module,
    loader: DataLoader,
    criterion: nn.Module,
    device: torch.device,
) -> Tuple[float, float]:
    model.eval()
    running_loss = 0.0
    correct = 0
    total = 0

    with torch.no_grad():
        for images, labels in loader:
            images = images.to(device)
            labels = labels.to(device)
            outputs = model(images)
            loss = criterion(outputs, labels)
            running_loss += loss.item() * images.size(0)
            total += images.size(0)
            correct += (outputs.argmax(dim=1) == labels).sum().item()

    return running_loss / total, correct / total


def export_onnx_model(model: nn.Module, output_path: Path, image_size: int) -> None:
    model.eval()
    dummy_input = torch.randn(1, 1, image_size, image_size)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    torch.onnx.export(
        model,
        dummy_input,
        output_path.as_posix(),
        input_names=['input'],
        output_names=['output'],
        dynamic_axes={'input': {0: 'batch'}, 'output': {0: 'batch'}},
        opset_version=16,
    )


def main() -> None:
    parser = argparse.ArgumentParser(
        description='Train a PyTorch shape classifier and export it as ONNX.',
    )
    parser.add_argument('--dataset', default='dataset', help='Path to dataset folder')
    parser.add_argument(
        '--output', default='shape-detect-app/public/model/shape_classifier', help='Output model directory',
    )
    parser.add_argument('--epochs', type=int, default=20, help='Training epochs')
    parser.add_argument('--batch-size', type=int, default=64, help='Batch size')
    parser.add_argument('--validation-split', type=float, default=0.2, help='Validation split')
    args = parser.parse_args()

    dataset_dir = Path(args.dataset)
    output_dir = Path(args.output)
    output_dir.mkdir(parents=True, exist_ok=True)

    print('Loading dataset from', dataset_dir)
    dataset = ShapeImageDataset(dataset_dir, LABELS, IMAGE_SIZE)
    print('Found', len(dataset), 'images for labels', LABELS)

    train_loader, val_loader = create_data_loaders(dataset, args.validation_split, args.batch_size)
    print('Train batches:', len(train_loader), 'Validation batches:', len(val_loader))

    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    print('Using device:', device)

    model = ShapeClassifier(num_classes=len(LABELS)).to(device)
    criterion = nn.CrossEntropyLoss()
    optimizer = torch.optim.Adam(model.parameters(), lr=1e-3)

    best_val_loss = float('inf')
    best_path = output_dir / 'best_shape_classifier.pt'

    for epoch in range(1, args.epochs + 1):
        train_loss, train_acc = train_epoch(model, train_loader, criterion, optimizer, device)
        val_loss, val_acc = evaluate(model, val_loader, criterion, device)

        print(
            f'Epoch {epoch}/{args.epochs} | train_loss={train_loss:.4f} train_acc={train_acc:.4f}'
            f' | val_loss={val_loss:.4f} val_acc={val_acc:.4f}'
        )

        if val_loss < best_val_loss:
            best_val_loss = val_loss
            torch.save(model.state_dict(), best_path)

    print('Training finished. Best validation loss:', best_val_loss)

    model.load_state_dict(torch.load(best_path, map_location='cpu'))
    model.eval()

    onnx_path = output_dir / 'model.onnx'
    export_onnx_model(model, onnx_path, IMAGE_SIZE)
    print('Exported ONNX model to', onnx_path)

    print('Saved PyTorch checkpoint to', best_path)
    print('Copy the generated model.onnx file to the frontend model folder if needed.')


if __name__ == '__main__':
    main()
