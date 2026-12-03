# Get user

ดูโปรไฟล์ของผู้ใช้คนใดก็ได้จาก id ใช้แสดงหน้าโปรไฟล์ของคนอื่น ถ้าต้องการข้อมูลของตัวเองให้ใช้ [me](../auth/me.md)

## Endpoint

```
GET /users/:id
Authorization: Bearer <accessToken>
```

ต้องล็อกอิน ส่ง access token ที่ได้จาก [login](../auth/login.md) หรือ [refresh](../auth/refresh.md) ใน header `Authorization`

| Header          | Required | กฎ                                                                  |
| --------------- | -------- | ------------------------------------------------------------------- |
| `Authorization` | ✅       | `Bearer ` ตามด้วย access token คำว่า `Bearer` ไม่สนตัวพิมพ์เล็กใหญ่ |

| Path parameter | Type             | หมายเหตุ                                              |
| -------------- | ---------------- | ---------------------------------------------------- |
| `id`           | string (UUID v7) | id ของผู้ใช้ ต้องเป็น UUID ตัวพิมพ์เล็กหรือใหญ่ก็ได้          |

ไม่มี request body และไม่มี query parameter

## Responses

### `200 OK` ได้โปรไฟล์ของผู้ใช้

คืนโปรไฟล์ไว้ใน key `data` มีเฉพาะข้อมูลที่ผู้ใช้คนอื่นเห็นได้ **ไม่มี `email` และ `updatedAt`** ต่างจาก response ของ [me](../auth/me.md)

```json
{
  "data": {
    "id": "019ad1c2-7b3e-7a41-9c2d-5f8e6a1b2c3d",
    "displayName": null,
    "bio": null,
    "profileImageUrl": null,
    "coverImageUrl": null,
    "createdAt": "2026-12-02T08:22:06.412Z"
  }
}
```

| Field                  | Type              | หมายเหตุ                         |
| ---------------------- | ----------------- | ------------------------------- |
| `data.id`              | string (UUID v7)  | ตัวพิมพ์เล็กเสมอ                    |
| `data.displayName`     | string \| null    | `null` ถ้ายังไม่ได้ตั้ง              |
| `data.bio`             | string \| null    | `null` ถ้ายังไม่ได้ตั้ง              |
| `data.profileImageUrl` | string \| null    | `null` ถ้ายังไม่ได้ตั้ง              |
| `data.coverImageUrl`   | string \| null    | `null` ถ้ายังไม่ได้ตั้ง              |
| `data.createdAt`       | string (ISO 8601) | วันเวลาที่สมัคร                     |

ขอ id ของตัวเองก็ได้ จะได้ข้อมูลชุดเดียวกับที่คนอื่นเห็น

### รูปแบบ error

error ทุกกรณีห่ออยู่ใน key `error`

```json
{
  "error": {
    "code": "USER_NOT_FOUND",
    "message": "User not found"
  }
}
```

| Field           | Type   | หมายเหตุ                                                        |
| --------------- | ------ | -------------------------------------------------------------- |
| `error.code`    | string | รหัสคงที่ ตัวพิมพ์ใหญ่คั่นด้วย `_` ใช้เขียนเงื่อนไขในโค้ดได้ จะไม่เปลี่ยนโดยไม่แจ้ง |
| `error.message` | string | ข้อความให้คนอ่าน อาจเปลี่ยนได้ ไม่ควรใช้เขียนเงื่อนไข                     |

### `400 Bad Request` id ไม่ใช่ UUID

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": [
      {
        "field": "id",
        "code": "invalid_format",
        "message": "User id must be a UUID"
      }
    ]
  }
}
```

| Field                     | Type   | หมายเหตุ                              |
| ------------------------- | ------ | ------------------------------------ |
| `error.details[].field`   | string | `id` เสมอ                              |
| `error.details[].code`    | string | `invalid_format`                     |
| `error.details[].message` | string | ข้อความให้คนอ่าน อาจเปลี่ยนได้              |

server ตรวจ access token ก่อน ถ้า token ใช้ไม่ได้จะได้ `401` แม้ id จะผิดรูปแบบ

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

### `404 Not Found` ไม่พบผู้ใช้

```json
{
  "error": {
    "code": "USER_NOT_FOUND",
    "message": "User not found"
  }
}
```

`id` เป็น UUID ถูกรูปแบบ แต่ไม่มีผู้ใช้ที่มี id นี้ หรือบัญชีถูกลบไปแล้ว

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
| 400    | `VALIDATION_ERROR`     | ✅          |
| 401    | `INVALID_ACCESS_TOKEN` | ❌          |
| 404    | `USER_NOT_FOUND`       | ❌          |
| 500    | `INTERNAL_ERROR`       | ❌          |

## ตัวอย่างด้วย curl

```bash
curl http://localhost:8000/users/019ad1c2-7b3e-7a41-9c2d-5f8e6a1b2c3d \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```
