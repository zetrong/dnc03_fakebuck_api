# List friends

> **สถานะ:** ใช้งานได้แล้ว

รายการเพื่อนของผู้ใช้คนใดก็ได้ รวมถึงตัวเอง มีเฉพาะคนที่ยอมรับกันแล้ว คำขอที่ยังรอตอบไม่อยู่ในรายการนี้

## Endpoint

```
GET /friends/of/:userId
Authorization: Bearer <accessToken>
```

ต้องล็อกอิน ส่ง access token ใน header `Authorization` แบบเดียวกับ [me](../auth/me.md)

| Path parameter | Type             | หมายเหตุ                                                 |
| -------------- | ---------------- | ------------------------------------------------------- |
| `userId`       | string (UUID v7) | id ของผู้ใช้ที่จะดูรายการเพื่อน ตัวพิมพ์เล็กหรือใหญ่ก็ได้ เป็นตัวเองก็ได้ |

ไม่มี request body และไม่มี query parameter

## Responses

### `200 OK` ได้รายการ

เรียงจากคนที่เป็นเพื่อนกันล่าสุดก่อน ยังไม่มี pagination ได้ทั้งหมดในครั้งเดียว ถ้าไม่มีเพื่อนเลยได้ `[]`

```json
{
  "data": [
    {
      "user": {
        "id": "019ad1c3-0f4a-7c55-8e21-3b7d9a6c4e10",
        "displayName": "สมหญิง",
        "profileImageUrl": null
      },
      "friendsSince": "2026-12-03T08:29:17.855Z"
    }
  ]
}
```

| Field                         | Type              | หมายเหตุ                              |
| ----------------------------- | ----------------- | ------------------------------------ |
| `data[].user.id`              | string (UUID v7)  | เพื่อนของ `userId`                     |
| `data[].user.displayName`     | string \| null    | `null` ถ้ายังไม่ได้ตั้ง                   |
| `data[].user.profileImageUrl` | string \| null    | `null` ถ้ายังไม่ได้ตั้ง                   |
| `data[].friendsSince`         | string (ISO 8601) | เวลาที่[ยอมรับ](./accept-request.md)คำขอ |

`user` มีแค่ 3 field นี้ ไม่มีอีเมล

response มี header `Cache-Control: no-store`

### Error

error ห่ออยู่ใน key `error` แบบเดียวกับ [send request](./send-request.md#รูปแบบ-error) ทั้ง body และ `details`

| Status | `error.code`           | มี `details` | เมื่อไร                                   |
| ------ | ---------------------- | ----------- | --------------------------------------- |
| 400    | `VALIDATION_ERROR`     | ✅          | `userId` ไม่ใช่ UUID (`field` เป็น `userId`) |
| 401    | `INVALID_ACCESS_TOKEN` | ❌          | access token ใช้ไม่ได้                      |
| 404    | `USER_NOT_FOUND`       | ❌          | ไม่มีผู้ใช้ที่มี id นี้                          |
| 500    | `INTERNAL_ERROR`       | ❌          | ข้อผิดพลาดที่ไม่คาดคิด                        |

## ตัวอย่างด้วย curl

```bash
curl http://localhost:8000/friends/of/019ad1c3-0f4a-7c55-8e21-3b7d9a6c4e10 \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```
