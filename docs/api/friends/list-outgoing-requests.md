# List outgoing friend requests

> **สถานะ:** ใช้งานได้แล้ว

รายการคำขอเป็นเพื่อนที่**เรา**ส่งออกไปและอีกฝ่ายยังไม่ได้ตอบ ใช้แสดงคู่กับปุ่ม[ยกเลิก](./cancel-request.md)

## Endpoint

```
GET /friends/requests/outgoing
Authorization: Bearer <accessToken>
```

ต้องล็อกอิน ส่ง access token ใน header `Authorization` แบบเดียวกับ [me](../auth/me.md)

ไม่มี path parameter, request body หรือ query parameter

## Responses

### `200 OK` ได้รายการ

รูปแบบเดียวกับ [list incoming requests](./list-incoming-requests.md#200-ok-ได้รายการ) ต่างกันที่ `user` คือคนที่เราส่งคำขอไปหา (ใช้เป็น `userId` ตอนยกเลิก) เรียงจากคำขอใหม่สุดก่อน ยังไม่มี pagination ถ้าไม่มีเลยได้ `[]`

```json
{
  "data": [
    {
      "user": {
        "id": "019ad1c3-0f4a-7c55-8e21-3b7d9a6c4e10",
        "displayName": null,
        "profileImageUrl": null
      },
      "requestedAt": "2026-12-03T08:29:17.642Z"
    }
  ]
}
```

response มี header `Cache-Control: no-store`

### Error

| Status | `error.code`           | มี `details` | เมื่อไร                 |
| ------ | ---------------------- | ----------- | --------------------- |
| 401    | `INVALID_ACCESS_TOKEN` | ❌          | access token ใช้ไม่ได้    |
| 500    | `INTERNAL_ERROR`       | ❌          | ข้อผิดพลาดที่ไม่คาดคิด      |

## ตัวอย่างด้วย curl

```bash
curl http://localhost:8000/friends/requests/outgoing \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```
