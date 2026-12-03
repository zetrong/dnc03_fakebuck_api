# Update profile image

> **สถานะ:** ออกแบบแล้ว ยังไม่ได้ implement

ตั้งรูปโปรไฟล์ของผู้ใช้ที่ล็อกอินอยู่ อัปโหลดรูปใหม่ทับรูปเดิมได้เลย ไม่ต้องลบก่อน ถ้าต้องการตั้งรูปหน้าปกให้ใช้ [update cover image](./update-cover-image.md)

## Endpoint

```
PUT /users/me/profile-image
Authorization: Bearer <accessToken>
Content-Type: multipart/form-data
```

ต้องล็อกอิน ส่ง access token ที่ได้จาก [login](../auth/login.md) หรือ [refresh](../auth/refresh.md) ใน header `Authorization` แก้ได้เฉพาะรูปของเจ้าของ token เท่านั้น

| Header          | Required | กฎ                                                                  |
| --------------- | -------- | ------------------------------------------------------------------- |
| `Authorization` | ✅       | `Bearer ` ตามด้วย access token คำว่า `Bearer` ไม่สนตัวพิมพ์เล็กใหญ่ |
| `Content-Type`  | ✅       | `multipart/form-data` พร้อม `boundary` ส่วนใหญ่ HTTP client ตั้งให้เอง |

Body เป็น `multipart/form-data` มีไฟล์เดียว

| Field   | Type | Required | กฎ                                                                    |
| ------- | ---- | -------- | --------------------------------------------------------------------- |
| `image` | file | ✅       | `image/jpeg`, `image/png` หรือ `image/webp` ขนาดไม่เกิน 5 MB (5,242,880 bytes) |

- server ตรวจชนิดไฟล์จากเนื้อไฟล์ (magic bytes) ไม่ได้ดูจากนามสกุลหรือ `Content-Type` ของไฟล์ที่ client ส่งมา ไฟล์อื่นที่เปลี่ยนนามสกุลเป็น `.jpg` จะไม่ผ่าน
- server ไม่ crop หรือย่อรูป เก็บตามที่ส่งมา
- ไม่มี query parameter

## Responses

### `200 OK` ตั้งรูปโปรไฟล์สำเร็จ

คืนข้อมูลผู้ใช้ที่อัปเดตแล้วไว้ใน key `data` รูปแบบเดียวกับ response ของ [me](../auth/me.md)

```json
{
  "data": {
    "id": "019ad1c2-7b3e-7a41-9c2d-5f8e6a1b2c3d",
    "email": "somchai@example.com",
    "displayName": null,
    "bio": null,
    "profileImageUrl": "https://res.cloudinary.com/demo/image/upload/v1764750000/fakebuck/users/019ad1c2-7b3e-7a41-9c2d-5f8e6a1b2c3d/profile.jpg",
    "coverImageUrl": null,
    "createdAt": "2026-12-02T08:22:06.412Z",
    "updatedAt": "2026-12-03T08:20:00.123Z"
  }
}
```

| Field                  | Type              | หมายเหตุ                                         |
| ---------------------- | ----------------- | ----------------------------------------------- |
| `data.profileImageUrl` | string            | URL แบบ `https` ของรูปใหม่บน Cloudinary            |
| `data.updatedAt`       | string (ISO 8601) | เปลี่ยนเป็นเวลาที่ตั้งรูป                              |
| field อื่น              |                   | เหมือน [me](../auth/me.md#200-ok-ได้ข้อมูลผู้ใช้)     |

URL เปลี่ยนทุกครั้งที่อัปโหลด (เลข `v…` ใน path) ให้ใช้ URL จาก response นี้แทน URL เดิมเสมอ อย่าประกอบ URL เอง

response มี header `Cache-Control: no-store`

### รูปแบบ error

error ทุกกรณีห่ออยู่ใน key `error`

```json
{
  "error": {
    "code": "PAYLOAD_TOO_LARGE",
    "message": "File too large"
  }
}
```

| Field           | Type   | หมายเหตุ                                                        |
| --------------- | ------ | -------------------------------------------------------------- |
| `error.code`    | string | รหัสคงที่ ตัวพิมพ์ใหญ่คั่นด้วย `_` ใช้เขียนเงื่อนไขในโค้ดได้ จะไม่เปลี่ยนโดยไม่แจ้ง |
| `error.message` | string | ข้อความให้คนอ่าน อาจเปลี่ยนได้ ไม่ควรใช้เขียนเงื่อนไข                     |

server ตรวจตามลำดับนี้: access token → ขนาดและจำนวนไฟล์ → มีไฟล์และชนิดไฟล์ → อัปโหลดไป Cloudinary จึงได้ error ของขั้นแรกที่ไม่ผ่าน

### `400 Bad Request` ไม่มีไฟล์ หรือชนิดไฟล์ไม่รองรับ

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": [
      {
        "field": "image",
        "code": "invalid_file_type",
        "message": "Image must be a JPEG, PNG or WebP file"
      }
    ]
  }
}
```

| Field                     | Type   | หมายเหตุ                                                                 |
| ------------------------- | ------ | ----------------------------------------------------------------------- |
| `error.details[].field`   | string | `image` เสมอ                                                             |
| `error.details[].code`    | string | `required` ไม่มีไฟล์ใน field `image` หรือไม่ได้ส่งเป็น multipart, `invalid_file_type` ไม่ใช่ JPEG, PNG หรือ WebP |
| `error.details[].message` | string | ข้อความให้คนอ่าน อาจเปลี่ยนได้                                                 |

### `400 Bad Request` ส่งไฟล์ผิด field หรือหลายไฟล์

```json
{
  "error": {
    "code": "BAD_REQUEST",
    "message": "Unexpected file field - file"
  }
}
```

ส่งไฟล์มาใน field ที่ไม่ใช่ `image` หรือส่งมากกว่า 1 ไฟล์ ไม่มี `details` เป็นข้อผิดพลาดของโค้ดฝั่ง client ไม่ใช่สิ่งที่ผู้ใช้แก้เองได้

### `401 Unauthorized` access token ใช้ไม่ได้

```json
{
  "error": {
    "code": "INVALID_ACCESS_TOKEN",
    "message": "Invalid or expired access token"
  }
}
```

กรณีเดียวกับ [me](../auth/me.md#401-unauthorized-access-token-ใช้ไม่ได้) คือไม่ส่ง token, token ผิดรูปแบบหรือหมดอายุ หรือบัญชีเจ้าของ token ถูกลบไปแล้ว ให้ขอ token ชุดใหม่ที่ [refresh](../auth/refresh.md) ครั้งเดียวแล้วเรียกใหม่

### `413 Payload Too Large` ไฟล์ใหญ่เกิน 5 MB

```json
{
  "error": {
    "code": "PAYLOAD_TOO_LARGE",
    "message": "File too large"
  }
}
```

server หยุดรับไฟล์ทันทีที่เกิน 5 MB ไม่มี `details` ควรเช็กขนาดไฟล์ที่ฝั่ง client ก่อนส่ง

### `502 Bad Gateway` อัปโหลดไป Cloudinary ไม่สำเร็จ

```json
{
  "error": {
    "code": "IMAGE_UPLOAD_FAILED",
    "message": "Failed to upload image"
  }
}
```

Cloudinary ตอบ error หรือติดต่อไม่ได้ รูปโปรไฟล์เดิมยังอยู่ ลองใหม่ภายหลังได้

### `500 Internal Server Error` ข้อผิดพลาดที่ไม่คาดคิด

เช่น เชื่อมต่อฐานข้อมูลไม่ได้ server ไม่ส่งรายละเอียดภายในออกมา

```json
{
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "Internal server error"
  }
}
```

ถ้าอัปโหลดไป Cloudinary สำเร็จแล้วแต่บันทึกลงฐานข้อมูลไม่สำเร็จ จะได้ `500` และ `profileImageUrl` ในฐานข้อมูลยังเป็น URL เดิม แต่เพราะรูปใหม่เขียนทับไฟล์เดิมบน Cloudinary URL เดิมจึงแสดงรูปใหม่ (อาจช้ากว่าปกติจนกว่า CDN จะล้าง cache)

### สรุป error codes

| Status | `error.code`           | มี `details` |
| ------ | ---------------------- | ----------- |
| 400    | `VALIDATION_ERROR`     | ✅          |
| 400    | `BAD_REQUEST`          | ❌          |
| 401    | `INVALID_ACCESS_TOKEN` | ❌          |
| 413    | `PAYLOAD_TOO_LARGE`    | ❌          |
| 502    | `IMAGE_UPLOAD_FAILED`  | ❌          |
| 500    | `INTERNAL_ERROR`       | ❌          |

## ตัวอย่างด้วย curl

```bash
curl -X PUT http://localhost:8000/users/me/profile-image \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -F image=@avatar.jpg
```

`-F` ตั้ง `Content-Type: multipart/form-data` และ `boundary` ให้เอง
