# Files and pictures

File uploads are stored on disk by the `file` module. Set `UPLOAD_DIR` (default `./uploads`, `/data/uploads` in Docker)
and `FILE_PUBLIC_URL` (default `/static`). Staff manage files at `/admin/uploads`, and files are served publicly at
`GET /static/{id}` with `X-Content-Type-Options: nosniff` and `Content-Security-Policy: default-src 'none'; sandbox`
(non-raster files are served with `Content-Disposition: attachment`).

Set `S3_BUCKET`, `S3_ACCESS_KEY_ID` and `S3_SECRET_ACCESS_KEY` to use S3-compatible storage instead. See
[Settings](settings.md#files).

## Pictures

Products and variants have several images in order, and a thumbnail each. `POST /admin/products/{id}` with `images` sets the
whole list: send `{"id": ...}` for those that stay. Removing an image from a product leaves the file alone, because other
products and old orders may show it. `DELETE /admin/uploads/{id}` refuses while something still shows it.

`GET /static/{id}?w=640&q=80` gives a smaller copy of a JPEG, PNG or GIF. Widths are 160, 320, 480, 640, 960, 1280 and 1920,
and never more than the original. `q` is rounded to tens from 40 to 90. Copies are upright and have no metadata except the
color profile. A GIF becomes a still PNG. **WebP and AVIF are served as they are**, because Go's standard library can't read
them, so upload JPEG or PNG. Files and product answers list the addresses: `images[].sizes`, `thumbnail_sizes`.

- Uploading takes the camera's notes, such as the place, out of JPEG, PNG and WebP files. AVIF files, and files that a
  browser sends straight to S3, keep them.
- Pictures that would take more than 120 MB to unpack are refused: more than about 70 megapixels for a
  normal JPEG, 25 for a PNG and 14 for a progressive JPEG.
- All resizing together uses at most 120 MB. Many requests for one size share one resize.
- Copies are kept in `IMAGE_CACHE_DIR` (default `.resized` inside `UPLOAD_DIR`), up to `IMAGE_CACHE_MB` (default 512, and 0
  for none). That is on disk with S3 as well.
- With S3 the smaller copies still come from this server. Set `FILE_PUBLIC_URL` to its full address, such as
  `https://api.shop.com/static`, when the shop runs on another domain.

`POST /admin/uploads/presigned-urls` gives an address that a browser can `PUT` one file to within 15 minutes, on S3 or on
this server. An S3 bucket needs a CORS rule that allows `PUT` from the admin.
