# Me

ดูข้อมูลของผู้ใช้ที่ล็อกอินอยู่ ระบุตัวผู้ใช้จาก access token

## Endpoint

```
GET /auth/me
Authorization: Bearer <accessToken>
```

ต้องล็อกอิน ส่ง access token ที่ได้จาก [login](./login.md) หรือ [refresh](./refresh.md) ใน header `Authorization`

| Header          | Required | กฎ                                                                  |
| --------------- | -------- | ------------------------------------------------------------------- |
| `Authorization` | ✅       | `Bearer ` ตามด้วย access token คำว่า `Bearer` ไม่สนตัวพิมพ์เล็กใหญ่ |

ไม่มี request body และไม่มี query parameter

## Responses

### `200 OK` ได้ข้อมูลผู้ใช้

คืนข้อมูลผู้ใช้ไว้ใน key `data` รูปแบบเดียวกับ response ของ [register](./register.md)

```json
{
  "data": {
    "id": "019ad1c2-7b3e-7a41-9c2d-5f8e6a1b2c3d",
    "email": "somchai@example.com",
    "displayName": null,
    "bio": null,
    "profileImageUrl": null,
    "coverImageUrl": null,
    "createdAt": "2026-12-02T08:22:06.412Z",
    "updatedAt": "2026-12-02T08:22:06.412Z"
  }
}
```

| Field                  | Type              | หมายเหตุ                         |
| ---------------------- | ----------------- | ------------------------------- |
| `data.id`              | string (UUID v7)  |                                 |
| `data.email`           | string            | เป็นตัวพิมพ์เล็กเสมอ                 |
| `data.displayName`     | string \| null    | `null` ถ้ายังไม่ได้ตั้ง              |
| `data.bio`             | string \| null    | `null` ถ้ายังไม่ได้ตั้ง              |
| `data.profileImageUrl` | string \| null    | `null` ถ้ายังไม่ได้ตั้ง              |
| `data.coverImageUrl`   | string \| null    | `null` ถ้ายังไม่ได้ตั้ง              |
| `data.createdAt`       | string (ISO 8601) | วันเวลาที่สมัคร                     |
| `data.updatedAt`       | string (ISO 8601) | วันเวลาที่แก้ข้อมูลบัญชีครั้งล่าสุด      |

ไม่มีรหัสผ่านหรือข้อมูลที่เกี่ยวกับรหัสผ่านใน response

response มี header `Cache-Control: no-store` เบราว์เซอร์และ proxy จะไม่เก็บ cache ไว้ เรียกใหม่ทุกครั้งจะได้ข้อมูลล่าสุดเสมอ

### รูปแบบ error

error ทุกกรณีห่ออยู่ใน key `error`

```json
{
  "error": {
    "code": "INVALID_ACCESS_TOKEN",
    "message": "Invalid or expired access token"
  }
}
```

| Field           | Type   | หมายเหตุ                                                        |
| --------------- | ------ | -------------------------------------------------------------- |
| `error.code`    | string | รหัสคงที่ ตัวพิมพ์ใหญ่คั่นด้วย `_` ใช้เขียนเงื่อนไขในโค้ดได้ จะไม่เปลี่ยนโดยไม่แจ้ง |
| `error.message` | string | ข้อความให้คนอ่าน อาจเปลี่ยนได้ ไม่ควรใช้เขียนเงื่อนไข                     |

### `401 Unauthorized` access token ใช้ไม่ได้

```json
{
  "error": {
    "code": "INVALID_ACCESS_TOKEN",
    "message": "Invalid or expired access token"
  }
}
```

ได้คำตอบเดียวกันทุกกรณีต่อไปนี้:

- ไม่ส่ง header `Authorization` หรือ header ไม่ได้ขึ้นต้นด้วย `Bearer `
- access token ผิดรูปแบบ หรือ signature ไม่ถูกต้อง
- access token หมดอายุแล้ว (เกิน `expiresIn` วินาทีนับจากตอนที่ได้รับ ตอนนี้คือ 15 นาที)
- บัญชีของผู้ใช้ใน token ถูกลบไปแล้ว

เมื่อได้ `401` ให้ขอ token ชุดใหม่ที่ [refresh](./refresh.md) ครั้งเดียวแล้วเรียกใหม่ ถ้า refresh ไม่สำเร็จให้ผู้ใช้ล็อกอินด้วยอีเมลและรหัสผ่านใหม่

access token ไม่ได้ถูกเก็บในฐานข้อมูล จึงยังใช้ได้จนหมดอายุแม้ผู้ใช้จะ [logout](./logout.md) แล้ว หรือ refresh token ถูกเพิกถอนเพราะ[การใช้ refresh token ซ้ำ](./refresh.md#การใช้-refresh-token-ซ้ำ-reuse-detection) ฝั่ง client ควรลบ access token ทิ้งเองตอน logout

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

### สรุป error codes

| Status | `error.code`           | มี `details` |
| ------ | ---------------------- | ----------- |
| 401    | `INVALID_ACCESS_TOKEN` | ❌          |
| 500    | `INTERNAL_ERROR`       | ❌          |

## ตัวอย่างด้วย curl

```bash
curl http://localhost:8000/auth/me \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```
