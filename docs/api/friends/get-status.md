# Get friendship status

> **สถานะ:** ใช้งานได้แล้ว

ดูความสัมพันธ์ระหว่างเรากับผู้ใช้อีกคน มองจากฝั่งเรา ใช้เลือกปุ่มบนหน้าโปรไฟล์ของคนอื่น (เพิ่มเพื่อน / ยกเลิกคำขอ / ยอมรับ / เพื่อน)

## Endpoint

```
GET /friends/status/:userId
Authorization: Bearer <accessToken>
```

ต้องล็อกอิน ส่ง access token ใน header `Authorization` แบบเดียวกับ [me](../auth/me.md)

| Path parameter | Type             | หมายเหตุ                                    |
| -------------- | ---------------- | ------------------------------------------ |
| `userId`       | string (UUID v7) | id ของอีกฝ่าย ตัวพิมพ์เล็กหรือใหญ่ก็ได้ ห้ามเป็นตัวเอง |

ไม่มี request body และไม่มี query parameter

## Responses

### `200 OK` ได้สถานะ

```json
{
  "data": {
    "userId": "019ad1c3-0f4a-7c55-8e21-3b7d9a6c4e10",
    "status": "INCOMING_REQUEST"
  }
}
```

| Field         | Type             | หมายเหตุ                      |
| ------------- | ---------------- | ---------------------------- |
| `data.userId` | string (UUID v7) | id ของอีกฝ่าย เป็นตัวพิมพ์เล็กเสมอ |
| `data.status` | string           | ค่าใดค่าหนึ่งในตารางด้านล่าง         |

| `status`           | ความหมาย                     | ปุ่มที่ควรแสดง                                    |
| ------------------ | --------------------------- | ---------------------------------------------- |
| `NONE`             | ยังไม่มีอะไรกัน                  | เพิ่มเพื่อน ([send](./send-request.md))             |
| `OUTGOING_REQUEST` | เราส่งคำขอไปแล้ว รออีกฝ่ายตอบ     | ยกเลิกคำขอ ([cancel](./cancel-request.md))        |
| `INCOMING_REQUEST` | อีกฝ่ายส่งคำขอมา รอเราตอบ        | ยอมรับ / ปฏิเสธ ([accept](./accept-request.md), [reject](./reject-request.md)) |
| `FRIENDS`          | เป็นเพื่อนกันแล้ว                 | เลิกเป็นเพื่อน ([unfriend](./unfriend.md))          |

response มี header `Cache-Control: no-store` เรียกใหม่ทุกครั้งจะได้สถานะล่าสุด

### Error

error ห่ออยู่ใน key `error` แบบเดียวกับ [send request](./send-request.md#รูปแบบ-error) ทั้ง body และ `details`

| Status | `error.code`           | มี `details` | เมื่อไร                                   |
| ------ | ---------------------- | ----------- | --------------------------------------- |
| 400    | `VALIDATION_ERROR`     | ✅          | `userId` ไม่ใช่ UUID (`field` เป็น `userId`) |
| 400    | `CANNOT_FRIEND_SELF`   | ❌          | `userId` เป็นตัวเอง                        |
| 401    | `INVALID_ACCESS_TOKEN` | ❌          | access token ใช้ไม่ได้                      |
| 404    | `USER_NOT_FOUND`       | ❌          | ไม่มีผู้ใช้ที่มี id นี้                          |
| 500    | `INTERNAL_ERROR`       | ❌          | ข้อผิดพลาดที่ไม่คาดคิด                        |

## ตัวอย่างด้วย curl

```bash
curl http://localhost:8000/friends/status/019ad1c3-0f4a-7c55-8e21-3b7d9a6c4e10 \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```
