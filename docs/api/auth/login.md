# Login

เข้าสู่ระบบด้วยอีเมลและรหัสผ่าน ได้ access token กับ refresh token กลับไป

## Endpoint

```
POST /auth/login
Content-Type: application/json
```

ไม่ต้องล็อกอิน

## Request body

| Field      | Type   | Required | กฎ                                                                       |
| ---------- | ------ | -------- | ------------------------------------------------------------------------ |
| `email`    | string | ✅       | รูปแบบอีเมลที่ถูกต้อง ยาวไม่เกิน 254 ตัวอักษร ระบบตัดช่องว่างหน้าหลังและแปลงเป็นตัวพิมพ์เล็กก่อนตรวจ |
| `password` | string | ✅       | ห้ามเป็นค่าว่าง ไม่ตรวจความยาวหรืออักขระ                                        |

field อื่นที่ไม่อยู่ในตารางจะถูกตัดทิ้ง ไม่ทำให้ request error

`password` ไม่ตรวจตามกฎตอนสมัคร ถ้าวันหลังกฎรหัสผ่านเปลี่ยน ผู้ใช้ที่ตั้งรหัสผ่านไว้ด้วยกฎเดิมยังล็อกอินได้ และรหัสผ่านที่ไม่ตรงกฎจะได้ `401` เหมือนรหัสผ่านผิดทั่วไป

### ตัวอย่าง

```json
{
  "email": "somchai@example.com",
  "password": "password123"
}
```

## Responses

### `200 OK` ล็อกอินสำเร็จ

คืน token ทั้งสองแบบไว้ใน key `data`

```json
{
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "4f9c2a7e1b...",
    "tokenType": "Bearer",
    "expiresIn": 900
  }
}
```

| Field               | Type   | หมายเหตุ                                                           |
| ------------------- | ------ | ----------------------------------------------------------------- |
| `data.accessToken`  | string | JWT ใช้เรียก endpoint ที่ต้องล็อกอิน                                     |
| `data.refreshToken` | string | ใช้ขอ access token ใหม่เมื่อตัวเดิมหมดอายุ มีอายุ 15 วันนับจากตอนล็อกอิน ไม่ใช่ JWT ห้ามส่งไปกับ request อื่น |
| `data.tokenType`    | string | เป็น `"Bearer"` เสมอ                                                |
| `data.expiresIn`    | number | อายุของ access token เป็นวินาที นับจากตอนที่ได้รับ                         |

### การใช้ token

ส่ง access token ใน header `Authorization` ทุกครั้งที่เรียก endpoint ที่ต้องล็อกอิน

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

เมื่อ access token หมดอายุ ให้ใช้ refresh token ขอชุดใหม่ที่ [refresh](./refresh.md) เก็บ refresh token ไว้ในที่ปลอดภัย เพราะใครมีก็ขอ access token ใหม่ได้จนกว่ามันจะหมดอายุหรือถูกเพิกถอน

refresh token หมดอายุ 15 วันหลังจากที่ได้รับ ถ้าไม่ได้ใช้ refresh ภายใน 15 วัน ต้องล็อกอินด้วยอีเมลและรหัสผ่านใหม่ ออกจากระบบด้วย [logout](./logout.md)

### รูปแบบ error

error ทุกกรณีห่ออยู่ใน key `error`

```json
{
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid email or password"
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
        "message": "Password is required"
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

| กรณี                                    | `field`    | `code`           | `message`                              |
| -------------------------------------- | ---------- | ---------------- | -------------------------------------- |
| ไม่มี body หรือ body ไม่ใช่ JSON object  | `""`       | `invalid_type`   | `Request body is required`             |
| ไม่ส่ง `email` หรือส่งมาไม่ใช่ string       | `email`    | `invalid_type`   | `Email is required`                    |
| อีเมลยาวเกิน 254 ตัวอักษร                  | `email`    | `too_big`        | `Email must be at most 254 characters` |
| อีเมลผิดรูปแบบ                            | `email`    | `invalid_format` | `Invalid email address`                |
| ไม่ส่ง `password` หรือส่งมาไม่ใช่ string    | `password` | `invalid_type`   | `Password is required`                 |
| `password` เป็นค่าว่าง `""`                | `password` | `too_small`      | `Password is required`                 |

### `400 Bad Request` body ไม่ใช่ JSON ที่ถูกต้อง

```json
{
  "error": {
    "code": "INVALID_JSON",
    "message": "Request body is not valid JSON"
  }
}
```

### `401 Unauthorized` อีเมลหรือรหัสผ่านไม่ถูกต้อง

```json
{
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid email or password"
  }
}
```

ไม่มีบัญชีของอีเมลนี้ กับรหัสผ่านผิด ได้คำตอบเดียวกันทุกอย่าง และใช้เวลาตอบใกล้เคียงกัน เพื่อไม่ให้ใช้ endpoint นี้ไล่เช็กว่าอีเมลไหนมีบัญชี

การเทียบอีเมลไม่สนตัวพิมพ์เล็กใหญ่ `Somchai@Example.com` กับ `somchai@example.com` ถือเป็นอีเมลเดียวกัน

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

| Status | `error.code`          | มี `details` |
| ------ | --------------------- | ----------- |
| 400    | `VALIDATION_ERROR`    | ✅          |
| 400    | `INVALID_JSON`        | ❌          |
| 401    | `INVALID_CREDENTIALS` | ❌          |
| 413    | `PAYLOAD_TOO_LARGE`   | ❌          |
| 500    | `INTERNAL_ERROR`      | ❌          |

## ตัวอย่างด้วย curl

```bash
curl -X POST http://localhost:8000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"somchai@example.com","password":"password123"}'
```
