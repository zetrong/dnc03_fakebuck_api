# Reject friend request

> **สถานะ:** ใช้งานได้แล้ว

ปฏิเสธคำขอเป็นเพื่อนที่ `userId` ส่งมาหา**เรา** คำขอถูกลบ อีกฝ่ายส่งใหม่ได้ภายหลัง (อีกฝ่ายไม่ได้รับแจ้ง สถานะของเขาจะกลับเป็น `NONE`)

## Endpoint

```
POST /friends/requests/:userId/reject
Authorization: Bearer <accessToken>
```

ต้องล็อกอิน ส่ง access token ใน header `Authorization` แบบเดียวกับ [me](../auth/me.md)

| Path parameter | Type             | หมายเหตุ                                               |
| -------------- | ---------------- | ----------------------------------------------------- |
| `userId`       | string (UUID v7) | id ของคนที่ส่งคำขอมาหาเรา ตัวพิมพ์เล็กหรือใหญ่ก็ได้ ห้ามเป็นตัวเอง |

ไม่มี request body และไม่มี query parameter

## Responses

### `204 No Content` ปฏิเสธแล้ว

ไม่มี body หลังจากนี้ [สถานะ](./get-status.md)ของทั้งสองฝั่งเป็น `NONE`

### Error

error ห่ออยู่ใน key `error` แบบเดียวกับ [send request](./send-request.md#รูปแบบ-error) ทั้ง body และ `details`

| Status | `error.code`               | มี `details` | เมื่อไร                                    |
| ------ | -------------------------- | ----------- | ---------------------------------------- |
| 400    | `VALIDATION_ERROR`         | ✅          | `userId` ไม่ใช่ UUID (`field` เป็น `userId`)  |
| 400    | `CANNOT_FRIEND_SELF`       | ❌          | `userId` เป็นตัวเอง                         |
| 401    | `INVALID_ACCESS_TOKEN`     | ❌          | access token ใช้ไม่ได้                       |
| 404    | `FRIEND_REQUEST_NOT_FOUND` | ❌          | ไม่มีคำขอจาก `userId` ที่รอเราตอบ              |
| 500    | `INTERNAL_ERROR`           | ❌          | ข้อผิดพลาดที่ไม่คาดคิด                         |

`404 FRIEND_REQUEST_NOT_FOUND` เกิดในกรณีเดียวกับ [accept](./accept-request.md#error) เช่น ปฏิเสธซ้ำ หรือคำขอเป็นของเราเอง (ให้ใช้ [cancel](./cancel-request.md) แทน)

## ตัวอย่างด้วย curl

```bash
curl -X POST http://localhost:8000/friends/requests/019ad1c3-0f4a-7c55-8e21-3b7d9a6c4e10/reject \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```
