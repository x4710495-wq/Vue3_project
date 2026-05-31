二、服务者管理模块接口文档（完整版）
1. 查询所有服务者
基本信息
请求路径：/servers

请求方式：GET

接口描述：该接口用于查询所有服务者列表（不分页，适用于下拉选择或简单展示）

请求参数
无

响应数据
参数格式：application/json

参数名	类型	是否必须	备注
code	number	必须	响应码，1代表成功，0代表失败
msg	string	非必须	提示信息
data	object[]	非必须	返回的数据列表
├─ id	number	非必须	服务者ID
├─ username	string	非必须	登录用户名
├─ realName	string	非必须	真实姓名
├─ phone	string	非必须	联系电话
├─ address	string	非必须	联系地址
├─ email	string	非必须	邮箱
├─ serviceCount	number	非必须	服务次数
├─ rating	number	非必须	评分
├─ idCardFront	string	非必须	身份证正面图片路径
├─ balance	number	非必须	账户余额
├─ status	number	非必须	账号状态（1-正常，0-禁用）
├─ createdAt	string	非必须	创建时间
├─ updatedAt	string	非必须	修改时间
响应数据样例：

json
{
  "code": 1,
  "msg": "success",
  "data": [
    {
      "id": 1,
      "username": "zhangdanfeng",
      "realName": "张丹枫",
      "phone": "13800138003",
      "address": "北京市西城区某某大街78号",
      "email": "zhangdanfeng@example.com",
      "serviceCount": 12,
      "rating": 4.8,
      "idCardFront": "/uploads/idcard/zhangdanfeng_front.jpg",
      "balance": 560.00,
      "status": 1,
      "createdAt": "2025-12-01T09:00:00",
      "updatedAt": "2025-12-01T09:00:00"
    }
  ]
}
2. 服务者信息分页查询
基本信息
请求路径：/servers/page

请求方式：GET

接口描述：该接口用于服务者列表数据的条件分页查询

请求参数
参数格式：queryString

参数名称	是否必须	示例	备注
realName	否	张	真实姓名（模糊匹配）
phone	否	138	联系电话（模糊匹配）
status	否	1	状态（1-正常，0-禁用）
email	否	zhang	邮箱（模糊匹配）
page	是	1	页码，默认1
pageSize	是	10	每页记录数，默认10
请求数据样例：

text
/servers/page?page=1&pageSize=10
/servers/page?realName=张&status=1&page=1&pageSize=10
响应数据
参数格式：application/json

名称	类型	是否必须	备注
code	number	必须	响应码，1成功，0失败
msg	string	非必须	提示信息
data	object	必须	返回的数据
├─ total	number	必须	总记录数
├─ rows	object[]	必须	数据列表
├─ id	number	非必须	服务者ID
├─ username	string	非必须	用户名
├─ realName	string	非必须	真实姓名
├─ phone	string	非必须	联系电话
├─ address	string	非必须	联系地址
├─ email	string	非必须	邮箱
├─ serviceCount	number	非必须	服务次数
├─ rating	number	非必须	评分
├─ idCardFront	string	非必须	身份证正面图片路径
├─ balance	number	非必须	账户余额
├─ status	number	非必须	状态
├─ createdAt	string	非必须	创建时间
├─ updatedAt	string	非必须	更新时间
响应数据样例：

json
{
  "code": 1,
  "msg": "success",
  "data": {
    "total": 6,
    "rows": [
      {
        "id": 1,
        "username": "zhangdanfeng",
        "realName": "张丹枫",
        "phone": "13800138003",
        "address": "北京市西城区某某大街78号",
        "email": "zhangdanfeng@example.com",
        "serviceCount": 12,
        "rating": 4.8,
        "idCardFront": "/uploads/idcard/zhangdanfeng_front.jpg",
        "balance": 560.00,
        "status": 1,
        "createdAt": "2025-12-01T09:00:00",
        "updatedAt": "2025-12-01T09:00:00"
      }
    ]
  }
}
3. 删除服务者
基本信息
请求路径：/servers/{id}

请求方式：DELETE

接口描述：该接口用于根据ID删除服务者数据（建议逻辑删除，将status置为0）

请求参数
参数类型：路径参数

参数名	类型	是否必须	备注
id	number	必须	服务者ID
请求参数样例：

text
/servers/1
响应数据
参数格式：application/json

参数名	类型	是否必须	备注
code	number	必须	响应码，1代表成功，0代表失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
响应数据样例：

json
{
  "code": 1,
  "msg": "success",
  "data": null
}
4. 添加服务者（注册）
基本信息
请求路径：/servers

请求方式：POST

接口描述：该接口用于添加新服务者（注册），密码加密存储

请求参数
格式：application/json

参数名	类型	是否必须	备注
username	string	必须	用户名，唯一
password	string	必须	登录密码
realName	string	必须	真实姓名
phone	string	必须	联系电话
address	string	必须	联系地址
email	string	否	邮箱
idCardFront	string	否	身份证正面图片路径
serviceCount	number	否	服务次数（默认0）
rating	number	否	评分（默认5.0）
请求参数样例：

json
{
  "username": "wangdali",
  "password": "123456",
  "realName": "王大力",
  "phone": "13912345678",
  "address": "北京市丰台区某某路99号",
  "email": "wangdali@example.com",
  "idCardFront": "/uploads/idcard/wangdali_front.jpg"
}
响应数据
参数格式：application/json

参数名	类型	是否必须	备注
code	number	必须	响应码，1代表成功，0代表失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
响应数据样例：

json
{
  "code": 1,
  "msg": "success",
  "data": null
}
5. 根据ID查询服务者详情
基本信息
请求路径：/servers/{id}

请求方式：GET

接口描述：该接口用于根据ID查询单个服务者数据

请求参数
参数格式：路径参数

参数名	类型	是否必须	备注
id	number	必须	服务者ID
请求参数样例：

text
/servers/1
响应数据
参数格式：application/json

参数名	类型	是否必须	备注
code	number	必须	响应码，1代表成功，0代表失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
├─ id	number	非必须	服务者ID
├─ username	string	非必须	用户名
├─ realName	string	非必须	真实姓名
├─ phone	string	非必须	联系电话
├─ address	string	非必须	联系地址
├─ email	string	非必须	邮箱
├─ serviceCount	number	非必须	服务次数
├─ rating	number	非必须	评分
├─ idCardFront	string	非必须	身份证正面图片
├─ balance	number	非必须	账户余额
├─ status	number	非必须	账号状态
├─ createdAt	string	非必须	创建时间
├─ updatedAt	string	非必须	修改时间
响应数据样例：

json
{
  "code": 1,
  "msg": "success",
  "data": {
    "id": 1,
    "username": "zhangdanfeng",
    "realName": "张丹枫",
    "phone": "13800138003",
    "address": "北京市西城区某某大街78号",
    "email": "zhangdanfeng@example.com",
    "serviceCount": 12,
    "rating": 4.8,
    "idCardFront": "/uploads/idcard/zhangdanfeng_front.jpg",
    "balance": 560.00,
    "status": 1,
    "createdAt": "2025-12-01T09:00:00",
    "updatedAt": "2025-12-20T15:30:00"
  }
}
6. 修改服务者信息
基本信息
请求路径：/servers

请求方式：PUT

接口描述：该接口用于修改服务者数据（可修改基本信息、密码、状态、服务次数、评分等）

请求参数
格式：application/json

参数名	类型	是否必须	备注
id	number	必须	服务者ID
realName	string	否	真实姓名
phone	string	否	联系电话
address	string	否	联系地址
email	string	否	邮箱
idCardFront	string	否	身份证正面图片路径
serviceCount	number	否	服务次数
rating	number	否	评分
password	string	否	新密码（不传则不修改）
status	number	否	账号状态（1-正常，0-禁用）
请求参数样例：

json
{
  "id": 1,
  "phone": "13800138888",
  "serviceCount": 13,
  "rating": 4.9
}
响应数据
参数格式：application/json

参数名	类型	是否必须	备注
code	number	必须	响应码，1代表成功，0代表失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
响应数据样例：

json
{
  "code": 1,
  "msg": "success",
  "data": null
}
7. 服务者登录
基本信息
请求路径：/servers/login

请求方式：POST

接口描述：该接口用于服务者登录认证

请求参数
格式：application/json

参数名	类型	是否必须	备注
username	string	必须	用户名
password	string	必须	密码
请求参数样例：

json
{
  "username": "zhangdanfeng",
  "password": "password"
}
响应数据
参数格式：application/json

参数名	类型	是否必须	备注
code	number	必须	响应码，1代表成功，0代表失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据，包含token和服务者基本信息
├─ token	string	非必须	身份令牌
├─ serverId	number	非必须	服务者ID
├─ username	string	非必须	用户名
├─ realName	string	非必须	真实姓名
├─ balance	number	非必须	账户余额
├─ email	string	非必须	邮箱
├─ serviceCount	number	非必须	服务次数
├─ rating	number	非必须	评分
├─ avatar	string	非必须	（服务者暂无头像字段，可忽略或返回null）
响应数据样例：

json
{
  "code": 1,
  "msg": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "serverId": 1,
    "username": "zhangdanfeng",
    "realName": "张丹枫",
    "balance": 560.00,
    "email": "zhangdanfeng@example.com",
    "serviceCount": 12,
    "rating": 4.8
  }
}
8. 禁用/启用服务者账号
基本信息
请求路径：/servers/{id}/status

请求方式：PATCH

接口描述：该接口用于切换服务者的启用/禁用状态（管理员操作）

请求参数
参数格式：路径参数 + application/json

参数名	类型	是否必须	备注
id	number	必须	服务者ID（路径参数）
status	number	必须	状态（1-启用，0-禁用）
请求参数样例：

text
PATCH /servers/1/status
Content-Type: application/json

{
  "status": 0
}
响应数据
参数格式：application/json

参数名	类型	是否必须	备注
code	number	必须	响应码，1成功，0失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
响应数据样例：

json
{
  "code": 1,
  "msg": "账号已禁用",
  "data": null
}
