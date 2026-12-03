# Accept friend request

> **สถานะ:** ใช้งานได้แล้ว

ยอมรับคำขอเป็นเพื่อนที่ `userId` ส่งมาหา**เรา** แล้วเป็นเพื่อนกัน

## Endpoint

```
POST /friends/requests/:userId/accept
Authorization: Bearer <accessToken>
```

ต้องล็อกอิน ส่ง access token ใน header `Authorization` แบบเดียวกับ [me](../auth/me.md)

| Path parameter | Type             | หมายเหตุ                                               |
| -------------- | ---------------- | ----------------------------------------------------- |
| `userId`       | string (UUID v7) | id ของคนที่ส่งคำขอมาหาเรา ตัวพิมพ์เล็กหรือใหญ่ก็ได้ ห้ามเป็นตัวเอง |

ไม่มี request body และไม่มี query parameter

## Responses

### `200 OK` เป็นเพื่อนกันแล้ว

คืนสถานะใหม่ รูปแบบเดียวกับ [get status](./get-status.md)

```json
{
  "data": {
    "userId": "019ad1c3-0f4a-7c55-8e21-3b7d9a6c4e10",
    "status": "FRIENDS"
  }
}
```

| Field         | Type             | หมายเหตุ                      |
| ------------- | ---------------- | ---------------------------- |
| `data.userId` | string (UUID v7) | id ของอีกฝ่าย เป็นตัวพิมพ์เล็กเสมอ |
| `data.status` | string           | `FRIENDS` เสมอ                |

เวลาที่ยอมรับจะเป็น `friendsSince` ใน[รายการเพื่อน](./list-friends.md)

### Error

error ห่ออยู่ใน key `error` แบบเดียวกับ [send request](./send-request.md#รูปแบบ-error) ทั้ง body และ `details`

| Status | `error.code`               | มี `details` | เมื่อไร                                    |
| ------ | -------------------------- | ----------- | ---------------------------------------- |
| 400    | `VALIDATION_ERROR`         | ✅          | `userId` ไม่ใช่ UUID (`field` เป็น `userId`)  |
| 400    | `CANNOT_FRIEND_SELF`       | ❌          | `userId` เป็นตัวเอง                         |
| 401    | `INVALID_ACCESS_TOKEN`     | ❌          | access token ใช้ไม่ได้                       |
| 404    | `FRIEND_REQUEST_NOT_FOUND` | ❌          | ไม่มีคำขอจาก `userId` ที่รอเราตอบ              |
| 500    | `INTERNAL_ERROR`           | ❌          | ข้อผิดพลาดที่ไม่คาดคิด                         |

`404 FRIEND_REQUEST_NOT_FOUND` รวมทุกกรณีที่ไม่มีคำขอให้ยอมรับ: `userId` ไม่ได้ส่งมา, ตอบไปแล้ว (ยอมรับซ้ำก็ได้ 404), อีกฝ่ายยกเลิกไปแล้ว, คำขอเป็นของเราที่ส่งไปหา `userId` (คนส่งยอมรับเองไม่ได้) หรือ `userId` ไม่มีอยู่จริง

## ตัวอย่างด้วย curl

```bash
curl -X POST http://localhost:8000/friends/requests/019ad1c3-0f4a-7c55-8e21-3b7d9a6c4e10/accept \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```
