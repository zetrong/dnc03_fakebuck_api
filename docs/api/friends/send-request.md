# Send friend request

> **สถานะ:** ใช้งานได้แล้ว

ส่งคำขอเป็นเพื่อนไปหาผู้ใช้อีกคน อีกฝ่าย[ยอมรับ](./accept-request.md)หรือ[ปฏิเสธ](./reject-request.md)ได้ ส่วนคนส่ง[ยกเลิก](./cancel-request.md)ได้ก่อนอีกฝ่ายตอบ

## Endpoint

```
POST /friends/requests/:userId
Authorization: Bearer <accessToken>
```

ต้องล็อกอิน ส่ง access token ที่ได้จาก [login](../auth/login.md) หรือ [refresh](../auth/refresh.md) ใน header `Authorization`

| Header          | Required | กฎ                                                                  |
| --------------- | -------- | ------------------------------------------------------------------- |
| `Authorization` | ✅       | `Bearer ` ตามด้วย access token คำว่า `Bearer` ไม่สนตัวพิมพ์เล็กใหญ่ |

| Path parameter | Type             | หมายเหตุ                                             |
| -------------- | ---------------- | --------------------------------------------------- |
| `userId`       | string (UUID v7) | id ของคนที่จะส่งคำขอไปหา ตัวพิมพ์เล็กหรือใหญ่ก็ได้ ห้ามเป็นตัวเอง |

ไม่มี request body และไม่มี query parameter

## Responses

### `201 Created` ส่งคำขอแล้ว

คืนสถานะใหม่ระหว่างเรากับ `userId` ไว้ใน key `data` รูปแบบเดียวกับ [get status](./get-status.md)

```json
{
  "data": {
    "userId": "019ad1c3-0f4a-7c55-8e21-3b7d9a6c4e10",
    "status": "OUTGOING_REQUEST"
  }
}
```

| Field         | Type             | หมายเหตุ                                  |
| ------------- | ---------------- | ---------------------------------------- |
| `data.userId` | string (UUID v7) | id ของอีกฝ่าย เป็นตัวพิมพ์เล็กเสมอ             |
| `data.status` | string           | `OUTGOING_REQUEST` เสมอ (เราส่งคำขอค้างอยู่) |

### รูปแบบ error

error ทุกกรณีห่ออยู่ใน key `error`

```json
{
  "error": {
    "code": "ALREADY_FRIENDS",
    "message": "You are already friends with this user"
  }
}
```

| Field           | Type   | หมายเหตุ                                                        |
| --------------- | ------ | -------------------------------------------------------------- |
| `error.code`    | string | รหัสคงที่ ตัวพิมพ์ใหญ่คั่นด้วย `_` ใช้เขียนเงื่อนไขในโค้ดได้ จะไม่เปลี่ยนโดยไม่แจ้ง |
| `error.message` | string | ข้อความให้คนอ่าน อาจเปลี่ยนได้ ไม่ควรใช้เขียนเงื่อนไข                     |

### `400 Bad Request` userId ไม่ใช่ UUID

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": [
      {
        "field": "userId",
        "code": "invalid_format",
        "message": "User id must be a UUID"
      }
    ]
  }
}
```

`details[].field` เป็น `userId` เสมอ server ตรวจ access token ก่อน ถ้า token ใช้ไม่ได้จะได้ `401` แม้ `userId` จะผิดรูปแบบ

### `400 Bad Request` ส่งหาตัวเอง

```json
{
  "error": {
    "code": "CANNOT_FRIEND_SELF",
    "message": "The other user cannot be yourself"
  }
}
```

### `401 Unauthorized` access token ใช้ไม่ได้

```json
{
  "error": {
    "code": "INVALID_ACCESS_TOKEN",
    "message": "Invalid or expired access token"
  }
}
```

กรณีเดียวกับ [me](../auth/me.md#401-unauthorized-access-token-ใช้ไม่ได้) ให้ขอ token ชุดใหม่ที่ [refresh](../auth/refresh.md) ครั้งเดียวแล้วเรียกใหม่

### `404 Not Found` ไม่พบผู้ใช้

```json
{
  "error": {
    "code": "USER_NOT_FOUND",
    "message": "User not found"
  }
}
```

ไม่มีผู้ใช้ที่มี id นี้ หรือบัญชีถูกลบไปแล้ว

### `409 Conflict` มีคำขอค้างอยู่แล้ว

```json
{
  "error": {
    "code": "FRIEND_REQUEST_ALREADY_EXISTS",
    "message": "A friend request between you already exists"
  }
}
```

มีคำขอที่ยังไม่ได้ตอบระหว่างเรากับ `userId` อยู่แล้ว **ไม่ว่าใครเป็นคนส่ง**:

- เราส่งไปแล้ว → รออีกฝ่ายตอบ หรือ[ยกเลิก](./cancel-request.md)ก่อน
- อีกฝ่ายส่งมาหาเราก่อน → ให้[ยอมรับ](./accept-request.md)แทน endpoint นี้ไม่ยอมรับให้อัตโนมัติ

ถ้าสองคนกดส่งหากันพร้อมกัน จะมีคนเดียวที่ได้ `201` อีกคนได้ `409` นี้

### `409 Conflict` เป็นเพื่อนกันแล้ว

```json
{
  "error": {
    "code": "ALREADY_FRIENDS",
    "message": "You are already friends with this user"
  }
}
```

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

| Status | `error.code`                    | มี `details` |
| ------ | ------------------------------- | ----------- |
| 400    | `VALIDATION_ERROR`              | ✅          |
| 400    | `CANNOT_FRIEND_SELF`            | ❌          |
| 401    | `INVALID_ACCESS_TOKEN`          | ❌          |
| 404    | `USER_NOT_FOUND`                | ❌          |
| 409    | `FRIEND_REQUEST_ALREADY_EXISTS` | ❌          |
| 409    | `ALREADY_FRIENDS`               | ❌          |
| 500    | `INTERNAL_ERROR`                | ❌          |

## ตัวอย่างด้วย curl

```bash
curl -X POST http://localhost:8000/friends/requests/019ad1c3-0f4a-7c55-8e21-3b7d9a6c4e10 \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```
