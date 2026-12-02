# Refresh

ใช้ refresh token ขอ access token กับ refresh token ชุดใหม่ เมื่อ access token เดิมหมดอายุ

refresh token ใช้ได้ครั้งเดียว เมื่อเรียก endpoint นี้สำเร็จ refresh token ที่ส่งมาจะถูกเพิกถอนทันที ต้องเก็บ refresh token ตัวใหม่จาก response ไว้ใช้ครั้งถัดไป

## Endpoint

```
POST /auth/refresh
Content-Type: application/json
```

ไม่ต้องส่ง access token ใช้ refresh token ใน body แทน

## Request body

| Field          | Type   | Required | กฎ                                                      |
| -------------- | ------ | -------- | ------------------------------------------------------- |
| `refreshToken` | string | ✅       | refresh token ที่ได้จาก login หรือจาก refresh ครั้งก่อน ห้ามเป็นค่าว่าง |

field อื่นที่ไม่อยู่ในตารางจะถูกตัดทิ้ง ไม่ทำให้ request error

### ตัวอย่าง

```json
{
  "refreshToken": "4f9c2a7e1b..."
}
```

## Responses

### `200 OK` ได้ token ชุดใหม่

รูปแบบเดียวกับ response ของ [login](./login.md) คืน token ทั้งสองแบบไว้ใน key `data`

```json
{
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "9b1e7d3c5a...",
    "tokenType": "Bearer",
    "expiresIn": 900
  }
}
```

| Field               | Type   | หมายเหตุ                                                                 |
| ------------------- | ------ | ----------------------------------------------------------------------- |
| `data.accessToken`  | string | JWT ใช้เรียก endpoint ที่ต้องล็อกอิน                                           |
| `data.refreshToken` | string | refresh token ตัวใหม่ มีอายุ 15 วันนับจากตอนที่ได้รับ ใช้แทนตัวเดิมที่ส่งมา ซึ่งใช้ไม่ได้แล้ว |
| `data.tokenType`    | string | เป็น `"Bearer"` เสมอ                                                      |
| `data.expiresIn`    | number | อายุของ access token เป็นวินาที นับจากตอนที่ได้รับ                               |

refresh token ตัวใหม่มีอายุ 15 วันนับจากตอน refresh ถ้า refresh ทุกครั้งก่อน refresh token หมดอายุ ผู้ใช้จะอยู่ในระบบต่อไปได้โดยไม่ต้องล็อกอินใหม่

ถ้าส่ง refresh token ตัวเดียวกันมาพร้อมกันหลาย request จะมีแค่ request เดียวที่ได้ `200` request ที่เหลือได้ `401`

### รูปแบบ error

error ทุกกรณีห่ออยู่ใน key `error`

```json
{
  "error": {
    "code": "INVALID_REFRESH_TOKEN",
    "message": "Invalid or expired refresh token"
  }
}
```

| Field           | Type   | หมายเหตุ                                                        |
| --------------- | ------ | -------------------------------------------------------------- |
| `error.code`    | string | รหัสคงที่ ตัวพิมพ์ใหญ่คั่นด้วย `_` ใช้เขียนเงื่อนไขในโค้ดได้ จะไม่เปลี่ยนโดยไม่แจ้ง |
| `error.message` | string | ข้อความให้คนอ่าน อาจเปลี่ยนได้ ไม่ควรใช้เขียนเงื่อนไข                     |
| `error.details` | array  | มีเฉพาะบาง `code` เช่น `VALIDATION_ERROR`                        |

### `400 Bad Request` body ไม่ผ่านการตรวจ

`error.details` มีหนึ่งรายการต่อหนึ่งปัญหา

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": [
      {
        "field": "refreshToken",
        "code": "too_small",
        "message": "Refresh token is required"
      }
    ]
  }
}
```

| Field                     | Type   | หมายเหตุ                                          |
| ------------------------- | ------ | ------------------------------------------------ |
| `error.details[].field`   | string | path ของ field เป็น `""` ถ้าปัญหาอยู่ที่ทั้ง body          |
| `error.details[].code`    | string | ประเภทของปัญหา ใช้เลือกข้อความที่จะแสดงให้ผู้ใช้เห็น        |
| `error.details[].message` | string | ข้อความภาษาอังกฤษให้คนอ่าน                           |

กรณีที่อาจได้รับ:

| กรณี                                         | `field`        | `code`         | `message`                   |
| ------------------------------------------- | -------------- | -------------- | --------------------------- |
| ไม่มี body หรือ body ไม่ใช่ JSON object       | `""`           | `invalid_type` | `Request body is required`  |
| ไม่ส่ง `refreshToken` หรือส่งมาไม่ใช่ string    | `refreshToken` | `invalid_type` | `Refresh token is required` |
| `refreshToken` เป็นค่าว่าง `""`                | `refreshToken` | `too_small`    | `Refresh token is required` |

### `400 Bad Request` body ไม่ใช่ JSON ที่ถูกต้อง

```json
{
  "error": {
    "code": "INVALID_JSON",
    "message": "Request body is not valid JSON"
  }
}
```

### `401 Unauthorized` refresh token ใช้ไม่ได้

```json
{
  "error": {
    "code": "INVALID_REFRESH_TOKEN",
    "message": "Invalid or expired refresh token"
  }
}
```

ได้คำตอบเดียวกันทุกกรณีต่อไปนี้:

- ไม่มี refresh token นี้ในระบบ
- refresh token หมดอายุแล้ว (เกิน 15 วันนับจากตอนที่ได้รับ)
- refresh token ถูกเพิกถอนแล้ว เพราะเคยใช้ refresh ไปแล้ว หรือเพราะ [logout](./logout.md)

เมื่อได้ `401` ให้ผู้ใช้ล็อกอินด้วยอีเมลและรหัสผ่านใหม่

### `413 Payload Too Large` body ใหญ่เกิน 100 KB

```json
{
  "error": {
    "code": "PAYLOAD_TOO_LARGE",
    "message": "request entity too large"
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

| Status | `error.code`            | มี `details` |
| ------ | ----------------------- | ----------- |
| 400    | `VALIDATION_ERROR`      | ✅          |
| 400    | `INVALID_JSON`          | ❌          |
| 401    | `INVALID_REFRESH_TOKEN` | ❌          |
| 413    | `PAYLOAD_TOO_LARGE`     | ❌          |
| 500    | `INTERNAL_ERROR`        | ❌          |

## ตัวอย่างด้วย curl

```bash
curl -X POST http://localhost:8000/auth/refresh \
  -H 'Content-Type: application/json' \
  -d '{"refreshToken":"4f9c2a7e1b..."}'
```
