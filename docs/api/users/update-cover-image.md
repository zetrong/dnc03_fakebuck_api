# Update cover image

> **สถานะ:** ออกแบบแล้ว ยังไม่ได้ implement

ตั้งรูปหน้าปกของผู้ใช้ที่ล็อกอินอยู่ อัปโหลดรูปใหม่ทับรูปเดิมได้เลย ไม่ต้องลบก่อน

ทำงานเหมือน [update profile image](./update-profile-image.md) ทุกอย่าง ต่างกันแค่ path และ field ที่เปลี่ยนใน response คือ `coverImageUrl`

## Endpoint

```
PUT /users/me/cover-image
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

- server ตรวจชนิดไฟล์จากเนื้อไฟล์ (magic bytes) ไม่ได้ดูจากนามสกุลหรือ `Content-Type` ของไฟล์ที่ client ส่งมา
- server ไม่ crop หรือย่อรูป หน้าโปรไฟล์แสดงรูปหน้าปกเป็นแนวกว้าง ควรใช้รูปแนวนอน
- ไม่มี query parameter

## Responses

### `200 OK` ตั้งรูปหน้าปกสำเร็จ

คืนข้อมูลผู้ใช้ที่อัปเดตแล้วไว้ใน key `data` รูปแบบเดียวกับ response ของ [me](../auth/me.md)

```json
{
  "data": {
    "id": "019ad1c2-7b3e-7a41-9c2d-5f8e6a1b2c3d",
    "email": "somchai@example.com",
    "displayName": null,
    "bio": null,
    "profileImageUrl": null,
    "coverImageUrl": "https://res.cloudinary.com/demo/image/upload/v1764750000/fakebuck/users/019ad1c2-7b3e-7a41-9c2d-5f8e6a1b2c3d/cover.jpg",
    "createdAt": "2026-12-02T08:22:06.412Z",
    "updatedAt": "2026-12-03T08:20:00.123Z"
  }
}
```

| Field                | Type              | หมายเหตุ                                         |
| -------------------- | ----------------- | ----------------------------------------------- |
| `data.coverImageUrl` | string            | URL แบบ `https` ของรูปใหม่บน Cloudinary            |
| `data.updatedAt`     | string (ISO 8601) | เปลี่ยนเป็นเวลาที่ตั้งรูป                              |
| field อื่น            |                   | เหมือน [me](../auth/me.md#200-ok-ได้ข้อมูลผู้ใช้)     |

URL เปลี่ยนทุกครั้งที่อัปโหลด (เลข `v…` ใน path) ให้ใช้ URL จาก response นี้แทน URL เดิมเสมอ อย่าประกอบ URL เอง

response มี header `Cache-Control: no-store`

### Error

error ทุกกรณีเหมือน [update profile image](./update-profile-image.md#รูปแบบ-error) ทั้ง body, `details` และลำดับการตรวจ

| Status | `error.code`           | มี `details` | เมื่อไร                                         |
| ------ | ---------------------- | ----------- | --------------------------------------------- |
| 400    | `VALIDATION_ERROR`     | ✅          | ไม่มีไฟล์ หรือชนิดไฟล์ไม่รองรับ (`field` เป็น `image`) |
| 400    | `BAD_REQUEST`          | ❌          | ส่งไฟล์ผิด field หรือหลายไฟล์                      |
| 401    | `INVALID_ACCESS_TOKEN` | ❌          | access token ใช้ไม่ได้                           |
| 413    | `PAYLOAD_TOO_LARGE`    | ❌          | ไฟล์ใหญ่เกิน 5 MB                               |
| 502    | `IMAGE_UPLOAD_FAILED`  | ❌          | อัปโหลดไป Cloudinary ไม่สำเร็จ รูปหน้าปกเดิมยังอยู่     |
| 500    | `INTERNAL_ERROR`       | ❌          | ข้อผิดพลาดที่ไม่คาดคิด                             |

## ตัวอย่างด้วย curl

```bash
curl -X PUT http://localhost:8000/users/me/cover-image \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -F image=@cover.jpg
```
