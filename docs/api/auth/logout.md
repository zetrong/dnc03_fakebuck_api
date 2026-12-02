# Logout

ออกจากระบบ โดยเพิกถอน refresh token หลังจากนี้ refresh token ตัวนี้จะใช้ [refresh](./refresh.md) ไม่ได้อีก

## Endpoint

```
POST /auth/logout
Content-Type: application/json
```

ไม่ต้องส่ง access token ใช้ refresh token ใน body แทน

## Request body

| Field          | Type   | Required | กฎ                       |
| -------------- | ------ | -------- | ------------------------ |
| `refreshToken` | string | ✅       | refresh token ที่จะเพิกถอน ห้ามเป็นค่าว่าง |

field อื่นที่ไม่อยู่ในตารางจะถูกตัดทิ้ง ไม่ทำให้ request error

### ตัวอย่าง

```json
{
  "refreshToken": "4f9c2a7e1b..."
}
```

## Responses

### `204 No Content` ออกจากระบบแล้ว

ไม่มี body

ได้ `204` เสมอเมื่อ body ผ่านการตรวจ แม้ refresh token จะไม่มีในระบบ หมดอายุ หรือถูกเพิกถอนไปแล้ว จึงเรียกซ้ำได้โดยไม่ error

logout เพิกถอนแค่ refresh token ไม่ได้ทำให้ access token ที่ออกไปแล้วใช้ไม่ได้ access token ยังใช้ได้จนหมดอายุเอง (ไม่เกิน 15 นาที) ฝั่ง client ควรลบทั้ง access token และ refresh token ทิ้งหลัง logout

### รูปแบบ error

error ทุกกรณีห่ออยู่ใน key `error`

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

| Field           | Type   | หมายเหตุ                                                        |
| --------------- | ------ | -------------------------------------------------------------- |
| `error.code`    | string | รหัสคงที่ ตัวพิมพ์ใหญ่คั่นด้วย `_` ใช้เขียนเงื่อนไขในโค้ดได้ จะไม่เปลี่ยนโดยไม่แจ้ง |
| `error.message` | string | ข้อความให้คนอ่าน อาจเปลี่ยนได้ ไม่ควรใช้เขียนเงื่อนไข                     |
| `error.details` | array  | มีเฉพาะบาง `code` เช่น `VALIDATION_ERROR`                        |

### `400 Bad Request` body ไม่ผ่านการตรวจ

`error.details` มีหนึ่งรายการต่อหนึ่งปัญหา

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

| Status | `error.code`       | มี `details` |
| ------ | ------------------ | ----------- |
| 400    | `VALIDATION_ERROR` | ✅          |
| 400    | `INVALID_JSON`     | ❌          |
| 413    | `PAYLOAD_TOO_LARGE` | ❌          |
| 500    | `INTERNAL_ERROR`   | ❌          |

## ตัวอย่างด้วย curl

```bash
curl -X POST http://localhost:8000/auth/logout \
  -H 'Content-Type: application/json' \
  -d '{"refreshToken":"4f9c2a7e1b..."}'
```
