3. 管理员管理模块接口文档
3.1 查询所有管理员
3.1.1 基本信息

请求路径：/admins


请求方式：GET


接口描述：该接口用于查询所有管理员列表（不分页，适用于下拉选择或简单展示）

3.1.2 请求参数
无
3.1.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 代表成功，0 代表失败
msg	string	非必须	提示信息
data	object[]	非必须	返回的数据列表
├─ id	number	非必须	管理员ID
├─ username	string	非必须	登录用户名
├─ realName	string	非必须	真实姓名
├─ avatar	string	非必须	头像路径
├─ role	number	非必须	角色（1-超级管理员，2-普通管理员）
├─ status	number	非必须	账号状态（1-正常，0-禁用）
├─ lastLoginAt	string	非必须	最后登录时间
├─ lastLoginIp	string	非必须	最后登录IP
├─ createdAt	string	非必须	创建时间
├─ updatedAt	string	非必须	修改时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": [    {      "id": 1,      "username": "admin",      "realName": "超级管理员",      "avatar": "/uploads/avatar/admin.jpg",      "role": 1,      "status": 1,      "lastLoginAt": "2025-12-27T08:30:00",      "lastLoginIp": "192.168.1.100",      "createdAt": "2025-12-01T09:00:00",      "updatedAt": "2025-12-27T08:30:00"    }  ]}

3.2 管理员信息分页查询
3.2.1 基本信息

请求路径：/admins/page


请求方式：GET


接口描述：该接口用于管理员列表数据的条件分页查询

3.2.2 请求参数
参数格式：queryString
参数说明：
参数名称	是否必须	示例	备注
username	否	admin	用户名（模糊匹配）
realName	否	张	真实姓名（模糊匹配）
role	否	1	角色（1-超级管理员，2-普通管理员）
status	否	1	状态（1-正常，0-禁用）
page	是	1	分页查询的页码，默认 1
pageSize	是	10	每页记录数，默认 10
请求数据样例：
text
/admins/page?page=1&pageSize=10/admins/page?username=admin&status=1&page=1&pageSize=10
3.2.3 响应数据
参数格式：application/json
参数说明：
名称	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	必须	返回的数据
├─ total	number	必须	总记录数
├─ rows	object[]	必须	数据列表
├─ id	number	非必须	管理员ID
├─ username	string	非必须	用户名
├─ realName	string	非必须	真实姓名
├─ avatar	string	非必须	头像路径
├─ role	number	非必须	角色
├─ status	number	非必须	状态
├─ lastLoginAt	string	非必须	最后登录时间
├─ lastLoginIp	string	非必须	最后登录IP
├─ createdAt	string	非必须	创建时间
├─ updatedAt	string	非必须	更新时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "total": 3,    "rows": [      {        "id": 1,        "username": "admin",        "realName": "超级管理员",        "avatar": "/uploads/avatar/admin.jpg",        "role": 1,        "status": 1,        "lastLoginAt": "2025-12-27T08:30:00",        "lastLoginIp": "192.168.1.100",        "createdAt": "2025-12-01T09:00:00",        "updatedAt": "2025-12-27T08:30:00"      },      {        "id": 2,        "username": "manager01",        "realName": "运营经理",        "avatar": "/uploads/avatar/manager01.jpg",        "role": 2,        "status": 1,        "lastLoginAt": "2025-12-26T14:20:00",        "lastLoginIp": "192.168.1.101",        "createdAt": "2025-12-02T10:30:00",        "updatedAt": "2025-12-26T14:20:00"      }    ]  }}

3.3 删除管理员
3.3.1 基本信息

请求路径：/admins/{id}


请求方式：DELETE


接口描述：该接口用于根据 ID 删除管理员数据（注意：超级管理员不可删除，业务逻辑限制）

3.3.2 请求参数
参数类型：路径参数
参数说明：
参数名	类型	是否必须	备注
id	number	必须	管理员ID
请求参数样例：
text
/admins/2
3.3.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 代表成功，0 代表失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": null}

3.4 添加管理员
3.4.1 基本信息

请求路径：/admins


请求方式：POST


接口描述：该接口用于添加新管理员账号（仅超级管理员可操作）

3.4.2 请求参数
格式：application/json
参数说明：
参数名	类型	是否必须	备注
username	string	必须	用户名，唯一
password	string	必须	登录密码
realName	string	必须	真实姓名
avatar	string	否	头像路径
role	number	必须	角色（1-超级管理员，2-普通管理员）
请求参数样例：
json
{  "username": "finance01",  "password": "123456",  "realName": "财务专员",  "avatar": "/uploads/avatar/finance01.jpg",  "role": 2}
3.4.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 代表成功，0 代表失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": null}

3.5 根据 ID 查询管理员详情
3.5.1 基本信息

请求路径：/admins/{id}


请求方式：GET


接口描述：该接口用于根据 ID 查询单个管理员数据

3.5.2 请求参数
参数格式：路径参数
参数说明：
参数名	类型	是否必须	备注
id	number	必须	管理员ID
请求参数样例：
text
/admins/1
3.5.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 代表成功，0 代表失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
├─ id	number	非必须	管理员ID
├─ username	string	非必须	用户名
├─ realName	string	非必须	真实姓名
├─ avatar	string	非必须	头像路径
├─ role	number	非必须	角色
├─ status	number	非必须	账号状态
├─ lastLoginAt	string	非必须	最后登录时间
├─ lastLoginIp	string	非必须	最后登录IP
├─ createdAt	string	非必须	创建时间
├─ updatedAt	string	非必须	修改时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "id": 1,    "username": "admin",    "realName": "超级管理员",    "avatar": "/uploads/avatar/admin.jpg",    "role": 1,    "status": 1,    "lastLoginAt": "2025-12-27T08:30:00",    "lastLoginIp": "192.168.1.100",    "createdAt": "2025-12-01T09:00:00",    "updatedAt": "2025-12-27T08:30:00"  }}

3.6 修改管理员信息
3.6.1 基本信息

请求路径：/admins


请求方式：PUT


接口描述：该接口用于修改管理员数据（可修改基本信息、密码、状态等，超级管理员权限更高）

3.6.2 请求参数
格式：application/json
参数说明：
参数名	类型	是否必须	备注
id	number	必须	管理员ID
realName	string	否	真实姓名
avatar	string	否	头像路径
role	number	否	角色（仅超级管理员可修改）
password	string	否	新密码（不传则不修改）
status	number	否	账号状态（1-正常，0-禁用）
请求参数样例：
json
{  "id": 2,  "realName": "运营总监",  "status": 1}
3.6.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 代表成功，0 代表失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": null}

3.7 管理员登录
3.7.1 基本信息

请求路径：/admins/login


请求方式：POST


接口描述：该接口用于管理员登录认证

3.7.2 请求参数
格式：application/json
参数说明：
参数名	类型	是否必须	备注
username	string	必须	用户名
password	string	必须	密码
请求参数样例：
json
{  "username": "admin",  "password": "password"}
3.7.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 代表成功，0 代表失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据，包含 token 和管理员基本信息
├─ token	string	非必须	身份令牌
├─ adminId	number	非必须	管理员ID
├─ username	string	非必须	用户名
├─ realName	string	非必须	真实姓名
├─ avatar	string	非必须	头像路径
├─ role	number	非必须	角色
响应数据样例：
json
{  "code": 1,  "msg": "登录成功",  "data": {    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",    "adminId": 1,    "username": "admin",    "realName": "超级管理员",    "avatar": "/uploads/avatar/admin.jpg",    "role": 1  }}

3.8 修改个人密码
3.8.1 基本信息

请求路径：/admins/password


请求方式：PUT


接口描述：该接口用于管理员修改自己的登录密码（需验证旧密码）

3.8.2 请求参数
格式：application/json
参数说明：
参数名	类型	是否必须	备注
oldPassword	string	必须	旧密码
newPassword	string	必须	新密码
请求参数样例：
json
{  "oldPassword": "password",  "newPassword": "newPassword123"}
3.8.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 代表成功，0 代表失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
响应数据样例：
json
{  "code": 1,  "msg": "密码修改成功",  "data": null}

3.9 禁用/启用管理员账号
3.9.1 基本信息

请求路径：/admins/{id}/status


请求方式：PATCH


接口描述：该接口用于切换管理员的启用/禁用状态（超级管理员操作，且不能禁用自己）

3.9.2 请求参数
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
id	number	必须	管理员ID（路径参数）
status	number	必须	状态（1-启用，0-禁用）
请求参数样例：
text
PATCH /admins/2/statusContent-Type: application/json{  "status": 0}
3.9.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
响应数据样例：
json
{  "code": 1,  "msg": "账号已禁用",  "data": null}
3. 管理员管理模块接口文档
3.1 查询所有管理员
3.1.1 基本信息

请求路径：/admins


请求方式：GET


接口描述：该接口用于查询所有管理员列表（不分页，适用于下拉选择或简单展示）

3.1.2 请求参数
无
3.1.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 代表成功，0 代表失败
msg	string	非必须	提示信息
data	object[]	非必须	返回的数据列表
├─ id	number	非必须	管理员ID
├─ username	string	非必须	登录用户名
├─ realName	string	非必须	真实姓名
├─ avatar	string	非必须	头像路径
├─ role	number	非必须	角色（1-超级管理员，2-普通管理员）
├─ status	number	非必须	账号状态（1-正常，0-禁用）
├─ lastLoginAt	string	非必须	最后登录时间
├─ lastLoginIp	string	非必须	最后登录IP
├─ createdAt	string	非必须	创建时间
├─ updatedAt	string	非必须	修改时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": [    {      "id": 1,      "username": "admin",      "realName": "超级管理员",      "avatar": "/uploads/avatar/admin.jpg",      "role": 1,      "status": 1,      "lastLoginAt": "2025-12-27T08:30:00",      "lastLoginIp": "192.168.1.100",      "createdAt": "2025-12-01T09:00:00",      "updatedAt": "2025-12-27T08:30:00"    }  ]}

3.2 管理员信息分页查询
3.2.1 基本信息

请求路径：/admins/page


请求方式：GET


接口描述：该接口用于管理员列表数据的条件分页查询

3.2.2 请求参数
参数格式：queryString
参数说明：
参数名称	是否必须	示例	备注
username	否	admin	用户名（模糊匹配）
realName	否	张	真实姓名（模糊匹配）
role	否	1	角色（1-超级管理员，2-普通管理员）
status	否	1	状态（1-正常，0-禁用）
page	是	1	分页查询的页码，默认 1
pageSize	是	10	每页记录数，默认 10
请求数据样例：
text
/admins/page?page=1&pageSize=10/admins/page?username=admin&status=1&page=1&pageSize=10
3.2.3 响应数据
参数格式：application/json
参数说明：
名称	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	必须	返回的数据
├─ total	number	必须	总记录数
├─ rows	object[]	必须	数据列表
├─ id	number	非必须	管理员ID
├─ username	string	非必须	用户名
├─ realName	string	非必须	真实姓名
├─ avatar	string	非必须	头像路径
├─ role	number	非必须	角色
├─ status	number	非必须	状态
├─ lastLoginAt	string	非必须	最后登录时间
├─ lastLoginIp	string	非必须	最后登录IP
├─ createdAt	string	非必须	创建时间
├─ updatedAt	string	非必须	更新时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "total": 3,    "rows": [      {        "id": 1,        "username": "admin",        "realName": "超级管理员",        "avatar": "/uploads/avatar/admin.jpg",        "role": 1,        "status": 1,        "lastLoginAt": "2025-12-27T08:30:00",        "lastLoginIp": "192.168.1.100",        "createdAt": "2025-12-01T09:00:00",        "updatedAt": "2025-12-27T08:30:00"      },      {        "id": 2,        "username": "manager01",        "realName": "运营经理",        "avatar": "/uploads/avatar/manager01.jpg",        "role": 2,        "status": 1,        "lastLoginAt": "2025-12-26T14:20:00",        "lastLoginIp": "192.168.1.101",        "createdAt": "2025-12-02T10:30:00",        "updatedAt": "2025-12-26T14:20:00"      }    ]  }}

3.3 删除管理员
3.3.1 基本信息

请求路径：/admins/{id}


请求方式：DELETE


接口描述：该接口用于根据 ID 删除管理员数据（注意：超级管理员不可删除，业务逻辑限制）

3.3.2 请求参数
参数类型：路径参数
参数说明：
参数名	类型	是否必须	备注
id	number	必须	管理员ID
请求参数样例：
text
/admins/2
3.3.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 代表成功，0 代表失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": null}

3.4 添加管理员
3.4.1 基本信息

请求路径：/admins


请求方式：POST


接口描述：该接口用于添加新管理员账号（仅超级管理员可操作）

3.4.2 请求参数
格式：application/json
参数说明：
参数名	类型	是否必须	备注
username	string	必须	用户名，唯一
password	string	必须	登录密码
realName	string	必须	真实姓名
avatar	string	否	头像路径
role	number	必须	角色（1-超级管理员，2-普通管理员）
请求参数样例：
json
{  "username": "finance01",  "password": "123456",  "realName": "财务专员",  "avatar": "/uploads/avatar/finance01.jpg",  "role": 2}
3.4.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 代表成功，0 代表失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": null}

3.5 根据 ID 查询管理员详情
3.5.1 基本信息

请求路径：/admins/{id}


请求方式：GET


接口描述：该接口用于根据 ID 查询单个管理员数据

3.5.2 请求参数
参数格式：路径参数
参数说明：
参数名	类型	是否必须	备注
id	number	必须	管理员ID
请求参数样例：
text
/admins/1
3.5.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 代表成功，0 代表失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
├─ id	number	非必须	管理员ID
├─ username	string	非必须	用户名
├─ realName	string	非必须	真实姓名
├─ avatar	string	非必须	头像路径
├─ role	number	非必须	角色
├─ status	number	非必须	账号状态
├─ lastLoginAt	string	非必须	最后登录时间
├─ lastLoginIp	string	非必须	最后登录IP
├─ createdAt	string	非必须	创建时间
├─ updatedAt	string	非必须	修改时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "id": 1,    "username": "admin",    "realName": "超级管理员",    "avatar": "/uploads/avatar/admin.jpg",    "role": 1,    "status": 1,    "lastLoginAt": "2025-12-27T08:30:00",    "lastLoginIp": "192.168.1.100",    "createdAt": "2025-12-01T09:00:00",    "updatedAt": "2025-12-27T08:30:00"  }}

3.6 修改管理员信息
3.6.1 基本信息

请求路径：/admins


请求方式：PUT


接口描述：该接口用于修改管理员数据（可修改基本信息、密码、状态等，超级管理员权限更高）

3.6.2 请求参数
格式：application/json
参数说明：
参数名	类型	是否必须	备注
id	number	必须	管理员ID
realName	string	否	真实姓名
avatar	string	否	头像路径
role	number	否	角色（仅超级管理员可修改）
password	string	否	新密码（不传则不修改）
status	number	否	账号状态（1-正常，0-禁用）
请求参数样例：
json
{  "id": 2,  "realName": "运营总监",  "status": 1}
3.6.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 代表成功，0 代表失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": null}

3.7 管理员登录
3.7.1 基本信息

请求路径：/admins/login


请求方式：POST


接口描述：该接口用于管理员登录认证

3.7.2 请求参数
格式：application/json
参数说明：
参数名	类型	是否必须	备注
username	string	必须	用户名
password	string	必须	密码
请求参数样例：
json
{  "username": "admin",  "password": "password"}
3.7.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 代表成功，0 代表失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据，包含 token 和管理员基本信息
├─ token	string	非必须	身份令牌
├─ adminId	number	非必须	管理员ID
├─ username	string	非必须	用户名
├─ realName	string	非必须	真实姓名
├─ avatar	string	非必须	头像路径
├─ role	number	非必须	角色
响应数据样例：
json
{  "code": 1,  "msg": "登录成功",  "data": {    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",    "adminId": 1,    "username": "admin",    "realName": "超级管理员",    "avatar": "/uploads/avatar/admin.jpg",    "role": 1  }}

3.8 修改个人密码
3.8.1 基本信息

请求路径：/admins/password


请求方式：PUT


接口描述：该接口用于管理员修改自己的登录密码（需验证旧密码）

3.8.2 请求参数
格式：application/json
参数说明：
参数名	类型	是否必须	备注
oldPassword	string	必须	旧密码
newPassword	string	必须	新密码
请求参数样例：
json
{  "oldPassword": "password",  "newPassword": "newPassword123"}
3.8.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 代表成功，0 代表失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
响应数据样例：
json
{  "code": 1,  "msg": "密码修改成功",  "data": null}

3.9 禁用/启用管理员账号
3.9.1 基本信息

请求路径：/admins/{id}/status


请求方式：PATCH


接口描述：该接口用于切换管理员的启用/禁用状态（超级管理员操作，且不能禁用自己）

3.9.2 请求参数
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
id	number	必须	管理员ID（路径参数）
status	number	必须	状态（1-启用，0-禁用）
请求参数样例：
text
PATCH /admins/2/statusContent-Type: application/json{  "status": 0}
3.9.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
响应数据样例：
json
{  "code": 1,  "msg": "账号已禁用",  "data": null}
