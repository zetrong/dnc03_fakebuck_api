# Cancel friend request

> **สถานะ:** ใช้งานได้แล้ว

ยกเลิกคำขอเป็นเพื่อนที่**เรา**ส่งไปหา `userId` และอีกฝ่ายยังไม่ได้ตอบ ยกเลิกแล้วส่งใหม่ได้

## Endpoint

```
DELETE /friends/requests/:userId
Authorization: Bearer <accessToken>
```

ต้องล็อกอิน ส่ง access token ใน header `Authorization` แบบเดียวกับ [me](../auth/me.md)

| Path parameter | Type             | หมายเหตุ                                                |
| -------------- | ---------------- | ------------------------------------------------------ |
| `userId`       | string (UUID v7) | id ของคนที่เราส่งคำขอไปหา ตัวพิมพ์เล็กหรือใหญ่ก็ได้ ห้ามเป็นตัวเอง |

ไม่มี request body และไม่มี query parameter

## Responses

### `204 No Content` ยกเลิกแล้ว

ไม่มี body หลังจากนี้ [สถานะ](./get-status.md)ของทั้งสองฝั่งเป็น `NONE`

### Error

error ห่ออยู่ใน key `error` แบบเดียวกับ [send request](./send-request.md#รูปแบบ-error) ทั้ง body และ `details`

| Status | `error.code`               | มี `details` | เมื่อไร                                   |
| ------ | -------------------------- | ----------- | --------------------------------------- |
| 400    | `VALIDATION_ERROR`         | ✅          | `userId` ไม่ใช่ UUID (`field` เป็น `userId`) |
| 400    | `CANNOT_FRIEND_SELF`       | ❌          | `userId` เป็นตัวเอง                        |
| 401    | `INVALID_ACCESS_TOKEN`     | ❌          | access token ใช้ไม่ได้                      |
| 404    | `FRIEND_REQUEST_NOT_FOUND` | ❌          | ไม่มีคำขอที่เราส่งไปหา `userId` และยังรอตอบ      |
| 500    | `INTERNAL_ERROR`           | ❌          | ข้อผิดพลาดที่ไม่คาดคิด                        |

`404 FRIEND_REQUEST_NOT_FOUND` รวมทุกกรณีที่ไม่มีคำขอให้ยกเลิก:

- ไม่เคยส่ง หรือยกเลิกไปแล้ว
- อีกฝ่ายตอบไปแล้ว (ยอมรับหรือปฏิเสธ)
- คำขอเป็นของอีกฝ่ายที่ส่งมาหาเรา ให้ใช้ [reject](./reject-request.md) แทน
- `userId` ไม่มีอยู่จริง (endpoint นี้ไม่ตรวจว่าผู้ใช้มีอยู่ จึงไม่มี `USER_NOT_FOUND`)

## ตัวอย่างด้วย curl

```bash
curl -X DELETE http://localhost:8000/friends/requests/019ad1c3-0f4a-7c55-8e21-3b7d9a6c4e10 \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```
