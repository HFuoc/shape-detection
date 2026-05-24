# Shape Detect App

Ứng dụng web nhận dạng các hình học đơn giản được vẽ trực tiếp trên màn hình theo thời gian thực. Người dùng vẽ bằng chuột hoặc thiết bị cảm ứng, ứng dụng sẽ dự đoán hình trong lúc đang vẽ bằng đường nét đứt màu xanh, sau đó chuẩn hóa hình và hiển thị nhãn khi người dùng thả chuột.

## Mục Tiêu Dự Án

Dự án được xây dựng cho bài tập: thiết kế app nhận dạng các hình dạng hình học đơn giản trên màn hình realtime, gồm:

- Hình tròn
- Tam giác
- Hình vuông
- Chữ nhật
- Hình thang
- Hình bình hành

Ứng dụng hiện sử dụng thuật toán hình học heuristic thay vì mô hình Machine Learning. Cách này giúp dự án nhẹ, ổn định, dễ chạy trên máy local và dễ giải thích khi báo cáo.

## Ngôn Ngữ Và Nền Tảng

- **TypeScript**: ngôn ngữ chính của toàn bộ phần frontend và thuật toán nhận dạng.
- **TSX**: dùng cho các React component.
- **CSS**: dùng để định dạng giao diện toolbar và layout cơ bản.
- **HTML**: file `index.html` là entry HTML của Vite.
- **Node.js + npm**: môi trường chạy lệnh cài đặt, dev server, test, lint và build.
- **Browser Canvas**: thao tác vẽ được render thông qua Konva trên nền canvas.

## Công Nghệ Và Thư Viện Sử Dụng

### Framework Và Runtime

- **React**: xây dựng giao diện người dùng theo component.
- **React DOM**: render React app vào DOM.
- **Vite**: dev server, bundler và build tool cho dự án frontend.
- **TypeScript**: kiểm tra kiểu dữ liệu, giúp code an toàn và dễ bảo trì hơn.

### Thư Viện Chức Năng Chính

- **Konva**: thư viện canvas 2D dùng để vẽ đường, hình chữ nhật, hình tròn và text.
- **React Konva**: binding giữa React và Konva, giúp render canvas bằng React component.
- **Zustand**: quản lý state của canvas, nét vẽ, hình đã nhận dạng, preview, màu và độ dày nét.
- **Lucide React**: cung cấp icon cho toolbar như bút vẽ, tẩy, xóa và nhận dạng.

### Công Cụ Phát Triển

- **ESLint**: kiểm tra lỗi code và quy tắc viết code.
- **Vitest**: chạy unit test cho thuật toán nhận dạng.
- **typescript-eslint**: tích hợp TypeScript với ESLint.
- **@vitejs/plugin-react**: plugin React cho Vite.

## Tính Năng Chính

- Vẽ tự do trực tiếp trên canvas.
- Nhận dạng preview trong lúc đang vẽ.
- Chuẩn hóa nét vẽ thành hình học sau khi vẽ xong.
- Hiển thị nhãn tên hình đã nhận dạng.
- Chọn màu nét vẽ.
- Chỉnh độ dày nét vẽ.
- Xóa toàn bộ canvas.
- Có unit test cho các nhóm hình chính.

## Cấu Trúc Thư Mục

```text
shape-detect-app/
  public/
    favicon.svg

  src/
    components/
      Toolbar/
        Toolbar.tsx
        Toolbar.css

    core/
      math/
        geometry.ts
      recognition/
        recognizer.ts
        recognizer.test.ts
      types.ts

    features/
      canvas/
        CanvasBoard.tsx

    store/
      canvasStore.ts

    App.tsx
    index.css
    main.tsx

  index.html
  package.json
  package-lock.json
  vite.config.ts
  tsconfig.json
  tsconfig.app.json
  tsconfig.node.json
  eslint.config.js
```

## Vai Trò Các Thành Phần Chính

### `src/main.tsx`

Điểm khởi động của React app. File này render component `App` vào phần tử HTML có id là `root`.

### `src/App.tsx`

Component layout tổng. File này đặt `Toolbar` và `CanvasBoard` trong một màn hình toàn viewport.

### `src/components/Toolbar/Toolbar.tsx`

Thanh công cụ của ứng dụng, gồm:

- Nút bút vẽ
- Nút tẩy
- Nút xóa canvas
- Bộ chọn màu
- Thanh chỉnh độ dày nét
- Trạng thái engine nhận dạng hình học

### `src/features/canvas/CanvasBoard.tsx`

Vùng canvas chính của ứng dụng. File này chịu trách nhiệm:

- Nhận sự kiện pointer down, pointer move, pointer up.
- Render nét vẽ hiện tại.
- Render các nét vẽ chưa nhận dạng.
- Render preview hình đang được dự đoán.
- Render hình đã nhận dạng.
- Render label tên hình.

### `src/store/canvasStore.ts`

Nơi quản lý state bằng Zustand. Các state chính gồm:

- `strokes`: các nét vẽ tự do chưa nhận dạng.
- `shapes`: các hình đã nhận dạng.
- `currentStroke`: nét vẽ hiện tại.
- `previewShape`: hình đang được dự đoán trong lúc vẽ.
- `color`: màu nét vẽ.
- `thickness`: độ dày nét vẽ.

### `src/core/recognition/recognizer.ts`

File chứa thuật toán nhận dạng hình. Đầu vào là một `Stroke`, đầu ra là một `RecognizedShape` hoặc `null` nếu không nhận dạng được.

### `src/core/math/geometry.ts`

File chứa các hàm toán học hỗ trợ thuật toán:

- Tính khoảng cách giữa hai điểm.
- Tính tổng độ dài nét vẽ.
- Tính bounding box.
- Đơn giản hóa đường vẽ bằng thuật toán Ramer-Douglas-Peucker.
- Tạo vector từ hai điểm.
- Kiểm tra hai vector có song song không.
- Kiểm tra hai vector có vuông góc không.

### `src/core/types.ts`

File định nghĩa các kiểu dữ liệu dùng chung:

- `Point`
- `Stroke`
- `ShapeType`
- `RecognizedShape`

### `src/core/recognition/recognizer.test.ts`

File unit test cho thuật toán nhận dạng, bao gồm các trường hợp hình thang, chữ nhật, hình vuông và hình bình hành.

## Thuật Toán Nhận Dạng

Ứng dụng không phân loại bằng ảnh hoặc neural network. Thay vào đó, ứng dụng phân tích hình học của nét vẽ người dùng.

Quy trình tổng quát:

1. Lấy danh sách điểm của nét vẽ.
2. Tính độ dài nét vẽ, khoảng cách điểm đầu/cuối và bounding box.
3. Nếu điểm đầu và điểm cuối cách xa nhau gần bằng tổng độ dài nét vẽ, xem đó là đường thẳng.
4. Nếu điểm đầu và điểm cuối gần nhau, xem đó là hình kín.
5. Đơn giản hóa nét vẽ bằng thuật toán Ramer-Douglas-Peucker để lấy các đỉnh quan trọng.
6. Dựa vào số đỉnh và quan hệ giữa các cạnh để phân loại hình.

Quy tắc phân loại:

- **Tam giác**: hình kín có 3 đỉnh.
- **Hình vuông**: hình 4 đỉnh, hai cặp cạnh đối song song, các cạnh kề vuông góc, tỉ lệ rộng/cao gần 1.
- **Chữ nhật**: hình 4 đỉnh, hai cặp cạnh đối song song, các cạnh kề vuông góc, tỉ lệ rộng/cao không gần 1.
- **Hình bình hành**: hình 4 đỉnh, hai cặp cạnh đối song song, các cạnh kề không vuông góc.
- **Hình thang**: hình 4 đỉnh, chỉ có một cặp cạnh đối song song.
- **Hình tròn**: hình kín có nhiều hơn 4 đỉnh sau khi đơn giản hóa, độ dài nét vẽ gần với chu vi ước lượng của hình tròn.

## Mô Hình Nhận Dạng

Dự án hiện **không sử dụng mô hình Machine Learning**.

Lý do:

- Bài toán có thể giải quyết tốt bằng phân tích hình học cơ bản.
- TensorFlow/Python từng gây lỗi môi trường lặp lại trong quá trình thử nghiệm.
- Việc bỏ ML giúp app nhẹ hơn và ít phụ thuộc hơn.
- Thuật toán heuristic dễ giải thích khi bảo vệ bài.
- Dự án chạy hoàn toàn trên trình duyệt, không cần backend hoặc môi trường Python.

Nếu muốn nâng cấp trong tương lai, có thể thêm lại một pipeline ML riêng, nhưng nên tách khỏi app chính để không ảnh hưởng đến bản demo ổn định.

## Cách Chạy Dự Án

Cài dependency:

```powershell
npm.cmd install
```

Chạy dev server:

```powershell
npm.cmd run dev
```

Sau đó mở URL Vite in ra, thường là:

```text
http://localhost:5173/
```

Nếu PowerShell báo lỗi:

```text
npm.ps1 cannot be loaded because running scripts is disabled
```

hãy dùng `npm.cmd` như các lệnh bên trên. Nếu muốn gõ trực tiếp `npm run dev`, có thể cấp quyền script cho user hiện tại:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

## Lệnh Kiểm Tra

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run build
```

Ý nghĩa:

- `npm.cmd test`: chạy unit test bằng Vitest.
- `npm.cmd run lint`: kiểm tra code bằng ESLint.
- `npm.cmd run build`: typecheck TypeScript và build production bằng Vite.

## Ghi Chú Khi Demo

- Nên vẽ mỗi hình bằng một nét liên tục.
- Với hình kín, điểm cuối nên gần điểm đầu.
- Khi đang vẽ, outline xanh nét đứt là preview dự đoán.
- Khi thả chuột, ứng dụng chốt hình và hiển thị label.
- Nếu vẽ quá méo hoặc không khép kín, ứng dụng có thể giữ lại nét vẽ tự do thay vì chuẩn hóa thành hình.
