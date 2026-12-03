# Unfriend

> **สถานะ:** ใช้งานได้แล้ว

เลิกเป็นเพื่อนกับ `userId` ทำได้ทั้งสองฝั่ง หลังจากนี้ส่งคำขอใหม่ได้

## Endpoint

```
DELETE /friends/:userId
Authorization: Bearer <accessToken>
```

ต้องล็อกอิน ส่ง access token ใน header `Authorization` แบบเดียวกับ [me](../auth/me.md)

| Path parameter | Type             | หมายเหตุ                                      |
| -------------- | ---------------- | -------------------------------------------- |
| `userId`       | string (UUID v7) | id ของเพื่อน ตัวพิมพ์เล็กหรือใหญ่ก็ได้ ห้ามเป็นตัวเอง |

ไม่มี request body และไม่มี query parameter

## Responses

### `204 No Content` เลิกเป็นเพื่อนแล้ว

ไม่มี body หลังจากนี้ [สถานะ](./get-status.md)ของทั้งสองฝั่งเป็น `NONE`

### Error

error ห่ออยู่ใน key `error` แบบเดียวกับ [send request](./send-request.md#รูปแบบ-error) ทั้ง body และ `details`

| Status | `error.code`           | มี `details` | เมื่อไร                                   |
| ------ | ---------------------- | ----------- | --------------------------------------- |
| 400    | `VALIDATION_ERROR`     | ✅          | `userId` ไม่ใช่ UUID (`field` เป็น `userId`) |
| 400    | `CANNOT_FRIEND_SELF`   | ❌          | `userId` เป็นตัวเอง                        |
| 401    | `INVALID_ACCESS_TOKEN` | ❌          | access token ใช้ไม่ได้                      |
| 404    | `FRIENDSHIP_NOT_FOUND` | ❌          | ยังไม่ได้เป็นเพื่อนกัน                          |
| 500    | `INTERNAL_ERROR`       | ❌          | ข้อผิดพลาดที่ไม่คาดคิด                        |

`404 FRIENDSHIP_NOT_FOUND` รวมกรณีที่มีแค่คำขอค้างอยู่ด้วย endpoint นี้ลบคำขอไม่ได้ ให้ใช้ [cancel](./cancel-request.md) หรือ [reject](./reject-request.md) แทน

## ตัวอย่างด้วย curl

```bash
curl -X DELETE http://localhost:8000/friends/019ad1c3-0f4a-7c55-8e21-3b7d9a6c4e10 \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```
