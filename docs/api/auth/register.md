# Register

สมัครสมาชิกด้วยอีเมลและรหัสผ่าน

> **สถานะ:** ยังไม่เสร็จ endpoint นี้ตรวจ request body ได้แล้ว แต่ยังไม่บันทึกผู้ใช้ ตอนนี้ request ที่ผ่านการตรวจจะได้ `501 Not Implemented` ส่วน `201` และ `409` ด้านล่างเป็นพฤติกรรมที่วางแผนไว้ รูปแบบ error ที่ห่อด้วย key `error` ใช้งานได้แล้วทุกกรณี

## Endpoint

```
POST /auth/register
Content-Type: application/json
```

ไม่ต้องล็อกอิน

## Request body

| Field      | Type   | Required | กฎ                                                          |
| ---------- | ------ | -------- | ----------------------------------------------------------- |
| `email`    | string | ✅       | รูปแบบอีเมลที่ถูกต้อง ระบบตัดช่องว่างหน้าหลังและแปลงเป็นตัวพิมพ์เล็กก่อนตรวจ |
| `password` | string | ✅       | ยาว 8–72 ตัวอักษร ใช้ได้เฉพาะ `A-Z` `a-z` `0-9` และ `*` `_` `!` ห้ามมีช่องว่าง |

field อื่นที่ไม่อยู่ในตารางจะถูกตัดทิ้ง ไม่ทำให้ request error

### ตัวอย่าง

```json
{
  "email": "somchai@example.com",
  "password": "password123"
}
```

## Responses

### `201 Created` สมัครสำเร็จ (วางแผนไว้)

คืนข้อมูลผู้ใช้ที่สร้างใหม่ไว้ใน key `data` มีเฉพาะ field ตามตารางด้านล่าง ไม่มีรหัสผ่านหรือ hash ของรหัสผ่าน

```json
{
  "data": {
    "id": "019ad4f2-8c1e-7b3a-9f0d-2e5c6a7b8c9d",
    "email": "somchai@example.com",
    "displayName": null,
    "bio": null,
    "profileImageUrl": null,
    "coverImageUrl": null,
    "createdAt": "2026-12-01T05:30:00.000Z",
    "updatedAt": "2026-12-01T05:30:00.000Z"
  }
}
```

| Field                  | Type              | หมายเหตุ                |
| ---------------------- | ----------------- | ---------------------- |
| `data.id`              | string (UUID v7)  |                        |
| `data.email`           | string            | เป็นตัวพิมพ์เล็กเสมอ        |
| `data.displayName`     | string \| null    | ตอนสมัครเป็น `null` เสมอ |
| `data.bio`             | string \| null    | ตอนสมัครเป็น `null` เสมอ |
| `data.profileImageUrl` | string \| null    | ตอนสมัครเป็น `null` เสมอ |
| `data.coverImageUrl`   | string \| null    | ตอนสมัครเป็น `null` เสมอ |
| `data.createdAt`       | string (ISO 8601) |                        |
| `data.updatedAt`       | string (ISO 8601) |                        |

### รูปแบบ error

error ทุกกรณีห่ออยู่ใน key `error`

```json
{
  "error": {
    "code": "EMAIL_ALREADY_REGISTERED",
    "message": "Email already registered"
  }
}
```

| Field           | Type   | หมายเหตุ                                                        |
| --------------- | ------ | -------------------------------------------------------------- |
| `error.code`    | string | รหัสคงที่ ตัวพิมพ์ใหญ่คั่นด้วย `_` ใช้เขียนเงื่อนไขในโค้ดได้ จะไม่เปลี่ยนโดยไม่แจ้ง |
| `error.message` | string | ข้อความให้คนอ่าน อาจเปลี่ยนได้ ไม่ควรใช้เขียนเงื่อนไข                     |
| `error.details` | array  | มีเฉพาะบาง `code` เช่น `VALIDATION_ERROR`                        |

### `400 Bad Request` body ไม่ผ่านการตรวจ

`error.details` มีหนึ่งรายการต่อหนึ่งปัญหา field เดียวอาจมีหลายรายการ

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": [
      {
        "field": "email",
        "code": "invalid_format",
        "message": "Invalid email address"
      },
      {
        "field": "password",
        "code": "too_small",
        "message": "Password must be at least 8 characters"
      }
    ]
  }
}
```

| Field                     | Type   | หมายเหตุ                                                                                      |
| ------------------------- | ------ | -------------------------------------------------------------------------------------------- |
| `error.details[].field`   | string | path ของ field คั่นด้วยจุดสำหรับข้อมูลซ้อน เช่น `address.city` หรือ `tags.0` เป็น `""` ถ้าปัญหาอยู่ที่ทั้ง body |
| `error.details[].code`    | string | ประเภทของปัญหา ใช้เลือกข้อความที่จะแสดงให้ผู้ใช้เห็น                                                    |
| `error.details[].message` | string | ข้อความภาษาอังกฤษให้คนอ่าน                                                                       |

กรณีที่อาจได้รับ:

| กรณี                                          | `field`    | `code`           | `message`                                              |
| -------------------------------------------- | ---------- | ---------------- | ------------------------------------------------------ |
| ไม่มี body หรือ body ไม่ใช่ JSON object        | `""`       | `invalid_type`   | `Request body is required`                             |
| ไม่ส่ง `email` หรือส่งมาไม่ใช่ string             | `email`    | `invalid_type`   | `Email is required`                                    |
| อีเมลผิดรูปแบบ                                  | `email`    | `invalid_format` | `Invalid email address`                                |
| ไม่ส่ง `password` หรือส่งมาไม่ใช่ string          | `password` | `invalid_type`   | `Password is required`                                 |
| รหัสผ่านสั้นกว่า 8 ตัว                             | `password` | `too_small`      | `Password must be at least 8 characters`               |
| รหัสผ่านยาวกว่า 72 ตัว                           | `password` | `too_big`        | `Password must be at most 72 characters`               |
| รหัสผ่านมีช่องว่างหรืออักขระนอกเหนือ `A-Z` `a-z` `0-9` `*` `_` `!` | `password` | `invalid_format` | `Password may only contain A-Z, a-z, 0-9, *, _ and !` |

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

### `409 Conflict` อีเมลนี้สมัครแล้ว (วางแผนไว้)

```json
{
  "error": {
    "code": "EMAIL_ALREADY_REGISTERED",
    "message": "Email already registered"
  }
}
```

การเทียบอีเมลไม่สนตัวพิมพ์เล็กใหญ่ `Somchai@Example.com` กับ `somchai@example.com` ถือเป็นอีเมลเดียวกัน

### `501 Not Implemented` ยังไม่เปิดใช้ (ชั่วคราว)

ได้คำตอบนี้เมื่อ body ผ่านการตรวจ ระหว่างที่ยังไม่ได้ทำส่วน hash รหัสผ่านและบันทึกผู้ใช้

```json
{
  "error": {
    "code": "NOT_IMPLEMENTED",
    "message": "Register is not implemented yet"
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

| Status | `error.code`               | มี `details` |
| ------ | -------------------------- | ----------- |
| 400    | `VALIDATION_ERROR`         | ✅          |
| 400    | `INVALID_JSON`             | ❌          |
| 409    | `EMAIL_ALREADY_REGISTERED` | ❌          |
| 413    | `PAYLOAD_TOO_LARGE`        | ❌          |
| 501    | `NOT_IMPLEMENTED`          | ❌          |
| 500    | `INTERNAL_ERROR`           | ❌          |

## ตัวอย่างด้วย curl

```bash
curl -X POST http://localhost:8000/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"email":"somchai@example.com","password":"password123"}'
```
