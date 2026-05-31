4. 服务分类管理模块接口文档
4.1 查询所有服务分类
4.1.1 基本信息

请求路径：/categories


请求方式：GET


接口描述：该接口用于查询所有服务分类列表（不分页，通常用于前端下拉选择或展示）

4.1.2 请求参数
无
4.1.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 代表成功，0 代表失败
msg	string	非必须	提示信息
data	object[]	非必须	返回的数据列表
├─ id	number	非必须	分类ID
├─ name	string	非必须	分类名称
├─ icon	string	非必须	分类图标路径
├─ sortOrder	number	非必须	排序值
├─ status	number	非必须	状态（1-显示，0-隐藏）
├─ createdAt	string	非必须	创建时间
├─ updatedAt	string	非必须	修改时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": [    {      "id": 1,      "name": "深度清洁",      "icon": "/uploads/icons/deep_clean.png",      "sortOrder": 1,      "status": 1,      "createdAt": "2025-12-01T09:00:00",      "updatedAt": "2025-12-01T09:00:00"    },    {      "id": 2,      "name": "日常保洁",      "icon": "/uploads/icons/daily_clean.png",      "sortOrder": 2,      "status": 1,      "createdAt": "2025-12-01T09:10:00",      "updatedAt": "2025-12-01T09:10:00"    }  ]}

4.2 服务分类分页查询
4.2.1 基本信息

请求路径：/categories/page


请求方式：GET


接口描述：该接口用于服务分类列表的条件分页查询

4.2.2 请求参数
参数格式：queryString
参数说明：
参数名称	是否必须	示例	备注
name	否	清洁	分类名称（模糊匹配）
status	否	1	状态（1-显示，0-隐藏）
page	是	1	分页查询的页码，默认 1
pageSize	是	10	每页记录数，默认 10
请求数据样例：
text
/categories/page?page=1&pageSize=10/categories/page?name=清洁&status=1&page=1&pageSize=10
4.2.3 响应数据
参数格式：application/json
参数说明：
名称	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	必须	返回的数据
├─ total	number	必须	总记录数
├─ rows	object[]	必须	数据列表
├─ id	number	非必须	分类ID
├─ name	string	非必须	分类名称
├─ icon	string	非必须	图标路径
├─ sortOrder	number	非必须	排序值
├─ status	number	非必须	状态
├─ createdAt	string	非必须	创建时间
├─ updatedAt	string	非必须	更新时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "total": 3,    "rows": [      {        "id": 1,        "name": "深度清洁",        "icon": "/uploads/icons/deep_clean.png",        "sortOrder": 1,        "status": 1,        "createdAt": "2025-12-01T09:00:00",        "updatedAt": "2025-12-01T09:00:00"      },      {        "id": 2,        "name": "日常保洁",        "icon": "/uploads/icons/daily_clean.png",        "sortOrder": 2,        "status": 1,        "createdAt": "2025-12-01T09:10:00",        "updatedAt": "2025-12-01T09:10:00"      }    ]  }}

4.3 删除服务分类
4.3.1 基本信息

请求路径：/categories/{id}


请求方式：DELETE


接口描述：该接口用于根据 ID 删除服务分类（需检查是否有关联的服务，若有则禁止删除）

4.3.2 请求参数
参数类型：路径参数
参数说明：
参数名	类型	是否必须	备注
id	number	必须	分类ID
请求参数样例：
text
/categories/1
4.3.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 代表成功，0 代表失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": null}

4.4 添加服务分类
4.4.1 基本信息

请求路径：/categories


请求方式：POST


接口描述：该接口用于添加新的服务分类

4.4.2 请求参数
格式：application/json
参数说明：
参数名	类型	是否必须	备注
name	string	必须	分类名称，唯一
icon	string	否	分类图标路径
sortOrder	number	否	排序值，默认 0
status	number	否	状态，默认 1（显示）
请求参数样例：
json
{  "name": "家电清洗",  "icon": "/uploads/icons/appliance_clean.png",  "sortOrder": 4,  "status": 1}
4.4.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 代表成功，0 代表失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": null}

4.5 根据 ID 查询服务分类详情
4.5.1 基本信息

请求路径：/categories/{id}


请求方式：GET


接口描述：该接口用于根据 ID 查询单个服务分类数据

4.5.2 请求参数
参数格式：路径参数
参数说明：
参数名	类型	是否必须	备注
id	number	必须	分类ID
请求参数样例：
text
/categories/1
4.5.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 代表成功，0 代表失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
├─ id	number	非必须	分类ID
├─ name	string	非必须	分类名称
├─ icon	string	非必须	图标路径
├─ sortOrder	number	非必须	排序值
├─ status	number	非必须	状态
├─ createdAt	string	非必须	创建时间
├─ updatedAt	string	非必须	修改时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "id": 1,    "name": "深度清洁",    "icon": "/uploads/icons/deep_clean.png",    "sortOrder": 1,    "status": 1,    "createdAt": "2025-12-01T09:00:00",    "updatedAt": "2025-12-20T10:30:00"  }}

4.6 修改服务分类信息
4.6.1 基本信息

请求路径：/categories


请求方式：PUT


接口描述：该接口用于修改服务分类数据

4.6.2 请求参数
格式：application/json
参数说明：
参数名	类型	是否必须	备注
id	number	必须	分类ID
name	string	否	分类名称
icon	string	否	图标路径
sortOrder	number	否	排序值
status	number	否	状态（1-显示，0-隐藏）
请求参数样例：
json
{  "id": 1,  "name": "专业深度清洁",  "sortOrder": 2}
4.6.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 代表成功，0 代表失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": null}

4.7 切换服务分类显示状态
4.7.1 基本信息

请求路径：/categories/{id}/status


请求方式：PATCH


接口描述：该接口用于切换服务分类的显示/隐藏状态

4.7.2 请求参数
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
id	number	必须	分类ID（路径参数）
status	number	必须	状态（1-显示，0-隐藏）
请求参数样例：
text
PATCH /categories/1/statusContent-Type: application/json{  "status": 0}
4.7.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
响应数据样例：
json
{  "code": 1,  "msg": "状态已更新",  "data": null}
