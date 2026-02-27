# T-Rex Dino (GitHub Pages)

Game T-Rex Dino viết bằng HTML/CSS/JavaScript thuần, chạy trực tiếp trên trình duyệt và host miễn phí bằng GitHub Pages.

## Chơi game

- `Space` hoặc `Arrow Up`: nhảy
- `Enter`: chơi lại khi thua
- Mobile: bấm nút `Jump`

## Chạy local

Bạn có thể mở trực tiếp file `index.html` hoặc chạy server tĩnh:

```bash
python3 -m http.server 8080
```

Sau đó mở:

```text
http://localhost:8080
```

## Deploy lên GitHub Pages

1. Tạo repo mới trên GitHub (ví dụ: `t-rex-dino`).
2. Push code lên nhánh `main`.
3. Vào `Settings` -> `Pages`.
4. Ở mục `Build and deployment`:
   - `Source`: `Deploy from a branch`
   - `Branch`: `main` và thư mục `/ (root)`
5. Bấm `Save` và chờ GitHub publish.
6. URL sẽ có dạng:

```text
https://<username>.github.io/<repo-name>/
```

## Cấu trúc

```text
.
├── index.html
├── style.css
├── script.js
└── README.md
```

