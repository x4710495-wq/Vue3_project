一、用户管理模块接口文档（完整版）
1. 查询所有用户
基本信息
请求路径：/users

请求方式：GET

接口描述：该接口用于查询所有用户列表（不分页，通常用于下拉选择或小数据量展示）

请求参数
无

响应数据
参数格式：application/json

参数名	类型	是否必须	备注
code	number	必须	响应码，1代表成功，0代表失败
msg	string	非必须	提示信息
data	object[]	非必须	返回的数据列表
├─ id	number	非必须	用户ID
├─ username	string	非必须	用户名
├─ balance	number	非必须	账户余额
├─ status	number	非必须	账号状态（1-正常，0-禁用）
├─ email	string	非必须	邮箱
├─ avatar	string	非必须	头像路径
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
      "username": "xiaoma",
      "balance": 902.00,
      "status": 1,
      "email": "xiaoma@example.com",
      "avatar": "/uploads/avatar/xiaoma.jpg",
      "createdAt": "2025-12-20T10:00:00",
      "updatedAt": "2025-12-27T20:44:27"
    }
  ]
}
2. 用户信息分页查询
基本信息
请求路径：/users/page

请求方式：GET

接口描述：该接口用于用户列表数据的条件分页查询

请求参数
参数格式：queryString

参数名称	是否必须	示例	备注
username	否	xiao	用户名（模糊匹配）
status	否	1	状态（1-正常，0-禁用）
email	否	xiao@	邮箱（模糊匹配）
page	是	1	分页查询的页码，如果未指定，默认为1
pageSize	是	10	分页查询的每页记录数，如果未指定，默认为10
请求数据样例：

text
/users/page?page=1&pageSize=10
/users/page?username=xiao&status=1&page=1&pageSize=10
响应数据
参数格式：application/json

名称	类型	是否必须	备注
code	number	必须	响应码,1成功,0失败
msg	string	非必须	提示信息
data	object	必须	返回的数据
├─ total	number	必须	总记录数
├─ rows	object[]	必须	数据列表
├─ id	number	非必须	用户ID
├─ username	string	非必须	用户名
├─ balance	number	非必须	账户余额
├─ status	number	非必须	状态
├─ email	string	非必须	邮箱
├─ avatar	string	非必须	头像路径
├─ createdAt	string	非必须	创建时间
├─ updatedAt	string	非必须	更新时间
响应数据样例：

json
{
  "code": 1,
  "msg": "success",
  "data": {
    "total": 8,
    "rows": [
      {
        "id": 1,
        "username": "xiaoma",
        "balance": 902.00,
        "status": 1,
        "email": "xiaoma@example.com",
        "avatar": "/uploads/avatar/xiaoma.jpg",
        "createdAt": "2025-12-20T10:00:00",
        "updatedAt": "2025-12-27T20:44:27"
      }
    ]
  }
}
3. 删除用户
基本信息
请求路径：/users/{id}

请求方式：DELETE

接口描述：该接口用于根据ID删除用户数据（建议逻辑删除，将status置为0）

请求参数
参数类型：路径参数

参数名	类型	是否必须	备注
id	number	必须	用户ID
请求参数样例：

text
/users/1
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
4. 添加用户（注册）
基本信息
请求路径：/users

请求方式：POST

接口描述：该接口用于添加新用户（注册），密码在服务端加密存储

请求参数
格式：application/json

参数名	类型	是否必须	备注
username	string	必须	用户名，唯一
password	string	必须	登录密码
email	string	否	邮箱
avatar	string	否	头像路径
请求参数样例：

json
{
  "username": "zhouzhiruo",
  "password": "123456",
  "email": "zhouzhiruo@example.com",
  "avatar": "/uploads/avatar/zhouzhiruo.jpg"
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
5. 根据ID查询用户详情
基本信息
请求路径：/users/{id}

请求方式：GET

接口描述：该接口用于根据ID查询单个用户数据

请求参数
参数格式：路径参数

参数名	类型	是否必须	备注
id	number	必须	用户ID
请求参数样例：

text
/users/1
响应数据
参数格式：application/json

参数名	类型	是否必须	备注
code	number	必须	响应码，1代表成功，0代表失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
├─ id	number	非必须	用户ID
├─ username	string	非必须	用户名
├─ balance	number	非必须	账户余额
├─ status	number	非必须	账号状态
├─ email	string	非必须	邮箱
├─ avatar	string	非必须	头像路径
├─ createdAt	string	非必须	创建时间
├─ updatedAt	string	非必须	修改时间
响应数据样例：

json
{
  "code": 1,
  "msg": "success",
  "data": {
    "id": 1,
    "username": "xiaoma",
    "balance": 902.00,
    "status": 1,
    "email": "xiaoma@example.com",
    "avatar": "/uploads/avatar/xiaoma.jpg",
    "createdAt": "2025-12-20T10:00:00",
    "updatedAt": "2025-12-27T20:44:27"
  }
}
6. 修改用户信息
基本信息
请求路径：/users

请求方式：PUT

接口描述：该接口用于修改用户数据（可修改用户名、密码、状态、邮箱、头像等）

请求参数
格式：application/json

参数名	类型	是否必须	备注
id	number	必须	用户ID
username	string	否	用户名
password	string	否	新密码（不传则不修改）
status	number	否	账号状态（1-正常，0-禁用）
email	string	否	邮箱
avatar	string	否	头像路径
请求参数样例：

json
{
  "id": 1,
  "email": "newemail@example.com",
  "avatar": "/uploads/avatar/xiaoma_new.jpg"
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
7. 用户登录
基本信息
请求路径：/users/login

请求方式：POST

接口描述：该接口用于用户登录认证

请求参数
格式：application/json

参数名	类型	是否必须	备注
username	string	必须	用户名
password	string	必须	密码
请求参数样例：

json
{
  "username": "xiaoma",
  "password": "password"
}
响应数据
参数格式：application/json

参数名	类型	是否必须	备注
code	number	必须	响应码，1代表成功，0代表失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据，包含token和用户基本信息
├─ token	string	非必须	身份令牌
├─ userId	number	非必须	用户ID
├─ username	string	非必须	用户名
├─ balance	number	非必须	账户余额
├─ email	string	非必须	邮箱
├─ avatar	string	非必须	头像路径
响应数据样例：

json
{
  "code": 1,
  "msg": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "userId": 1,
    "username": "xiaoma",
    "balance": 902.00,
    "email": "xiaoma@example.com",
    "avatar": "/uploads/avatar/xiaoma.jpg"
  }
}