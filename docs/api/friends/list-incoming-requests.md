# List incoming friend requests

> **สถานะ:** ใช้งานได้แล้ว

รายการคำขอเป็นเพื่อนที่คนอื่นส่งมาหา**เรา**และยังรอเราตอบ ใช้ทำหน้า "คำขอเป็นเพื่อน" ที่มีปุ่ม[ยอมรับ](./accept-request.md)และ[ปฏิเสธ](./reject-request.md) ส่วนคำขอที่เราส่งออกไปดูได้ที่ [list outgoing requests](./list-outgoing-requests.md)

## Endpoint

```
GET /friends/requests/incoming
Authorization: Bearer <accessToken>
```

ต้องล็อกอิน ส่ง access token ใน header `Authorization` แบบเดียวกับ [me](../auth/me.md)

ไม่มี path parameter, request body หรือ query parameter

## Responses

### `200 OK` ได้รายการ

เรียงจากคำขอใหม่สุดก่อน ยังไม่มี pagination ได้ทั้งหมดในครั้งเดียว ถ้าไม่มีเลยได้ `[]`

```json
{
  "data": [
    {
      "user": {
        "id": "019ad1c3-0f4a-7c55-8e21-3b7d9a6c4e10",
        "displayName": "สมหญิง",
        "profileImageUrl": "https://res.cloudinary.com/demo/image/upload/v1764750000/fakebuck/users/019ad1c3-0f4a-7c55-8e21-3b7d9a6c4e10/profile.jpg"
      },
      "requestedAt": "2026-12-03T08:29:17.642Z"
    }
  ]
}
```

| Field                         | Type              | หมายเหตุ                                   |
| ----------------------------- | ----------------- | ----------------------------------------- |
| `data[].user.id`              | string (UUID v7)  | คนที่ส่งคำขอมา ใช้เป็น `userId` ตอนยอมรับหรือปฏิเสธ |
| `data[].user.displayName`     | string \| null    | `null` ถ้ายังไม่ได้ตั้ง                        |
| `data[].user.profileImageUrl` | string \| null    | `null` ถ้ายังไม่ได้ตั้ง                        |
| `data[].requestedAt`          | string (ISO 8601) | เวลาที่ส่งคำขอ                               |

`user` มีแค่ 3 field นี้ ไม่มีอีเมล ถ้าต้องการข้อมูลเพิ่มให้ใช้ [get user](../users/get-user.md)

response มี header `Cache-Control: no-store`

### Error

error ห่ออยู่ใน key `error` แบบเดียวกับ [send request](./send-request.md#รูปแบบ-error)

| Status | `error.code`           | มี `details` | เมื่อไร                 |
| ------ | ---------------------- | ----------- | --------------------- |
| 401    | `INVALID_ACCESS_TOKEN` | ❌          | access token ใช้ไม่ได้    |
| 500    | `INTERNAL_ERROR`       | ❌          | ข้อผิดพลาดที่ไม่คาดคิด      |

## ตัวอย่างด้วย curl

```bash
curl http://localhost:8000/friends/requests/incoming \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```
