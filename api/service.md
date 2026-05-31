5. 家政服务管理模块接口文档
5.1 查询所有家政服务（用户端/管理端通用）
5.1.1 基本信息

请求路径：/services


请求方式：GET


接口描述：该接口用于查询所有已上架的家政服务列表（不分页，通常用于简单展示或下拉选择）

5.1.2 请求参数
无
5.1.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 代表成功，0 代表失败
msg	string	非必须	提示信息
data	object[]	非必须	返回的数据列表
├─ id	number	非必须	服务ID
├─ categoryId	number	非必须	所属分类ID
├─ name	string	非必须	服务名称
├─ price	number	非必须	服务价格
├─ unit	string	非必须	计价单位
├─ coverImage	string	非必须	封面图片路径
├─ viewCount	number	非必须	浏览次数
├─ favoriteCount	number	非必须	收藏次数
├─ saleCount	number	非必须	销售次数
├─ status	number	非必须	状态（1-上架，0-下架）
├─ createdAt	string	非必须	创建时间
├─ updatedAt	string	非必须	修改时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": [    {      "id": 1,      "categoryId": 3,      "name": "洗衣机维修",      "price": 150.00,      "unit": "次",      "coverImage": "/uploads/service/washer_repair.jpg",      "viewCount": 89,      "favoriteCount": 37,      "saleCount": 1,      "status": 1,      "createdAt": "2025-12-01T09:00:00",      "updatedAt": "2025-12-01T09:00:00"    }  ]}

5.2 家政服务分页查询（用户端）
5.2.1 基本信息

请求路径：/services/page


请求方式：GET


接口描述：该接口用于用户端家政服务列表的条件分页查询，支持按分类、名称搜索，仅返回上架服务

5.2.2 请求参数
参数格式：queryString
参数说明：
参数名称	是否必须	示例	备注
categoryId	否	3	分类ID
name	否	洗衣机	服务名称（模糊匹配）
page	是	1	分页查询的页码，默认 1
pageSize	是	10	每页记录数，默认 10
请求数据样例：
text
/services/page?page=1&pageSize=12/services/page?categoryId=3&name=空调&page=1&pageSize=12
5.2.3 响应数据
参数格式：application/json
参数说明：
名称	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	必须	返回的数据
├─ total	number	必须	总记录数
├─ rows	object[]	必须	数据列表
├─ id	number	非必须	服务ID
├─ categoryId	number	非必须	分类ID
├─ categoryName	string	非必须	分类名称
├─ name	string	非必须	服务名称
├─ price	number	非必须	服务价格
├─ unit	string	非必须	计价单位
├─ coverImage	string	非必须	封面图片
├─ viewCount	number	非必须	浏览次数
├─ favoriteCount	number	非必须	收藏次数
├─ saleCount	number	非必须	销售次数
├─ status	number	非必须	状态
├─ createdAt	string	非必须	创建时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "total": 6,    "rows": [      {        "id": 1,        "categoryId": 3,        "categoryName": "家电维修",        "name": "洗衣机维修",        "price": 150.00,        "unit": "次",        "coverImage": "/uploads/service/washer_repair.jpg",        "viewCount": 89,        "favoriteCount": 37,        "saleCount": 1,        "status": 1,        "createdAt": "2025-12-01T09:00:00"      }    ]  }}

5.3 管理端家政服务分页查询
5.3.1 基本信息

请求路径：/admin/services/page


请求方式：GET


接口描述：该接口用于管理端家政服务列表的条件分页查询，支持按分类、名称、状态筛选，返回全部服务（含下架）

5.3.2 请求参数
参数格式：queryString
参数说明：
参数名称	是否必须	示例	备注
categoryId	否	3	分类ID
name	否	清洗	服务名称（模糊匹配）
status	否	1	状态（1-上架，0-下架）
page	是	1	分页查询的页码，默认 1
pageSize	是	10	每页记录数，默认 10
请求数据样例：
text
/admin/services/page?page=1&pageSize=10/admin/services/page?categoryId=1&status=1&page=1&pageSize=10
5.3.3 响应数据
参数格式：application/json
参数说明：
名称	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	必须	返回的数据
├─ total	number	必须	总记录数
├─ rows	object[]	必须	数据列表
├─ id	number	非必须	服务ID
├─ categoryId	number	非必须	分类ID
├─ categoryName	string	非必须	分类名称
├─ name	string	非必须	服务名称
├─ price	number	非必须	服务价格
├─ unit	string	非必须	计价单位
├─ description	string	非必须	服务描述
├─ coverImage	string	非必须	封面图片
├─ images	array	非必须	详情图片数组
├─ viewCount	number	非必须	浏览次数
├─ favoriteCount	number	非必须	收藏次数
├─ saleCount	number	非必须	销售次数
├─ status	number	非必须	状态
├─ createdAt	string	非必须	创建时间
├─ updatedAt	string	非必须	更新时间
响应数据样例同 5.2.3，增加 description、images 字段。

5.4 删除家政服务
5.4.1 基本信息

请求路径：/services/{id}


请求方式：DELETE


接口描述：该接口用于根据 ID 删除家政服务（管理端操作，需检查是否有关联订单，若有关联则禁止删除）

5.4.2 请求参数
参数类型：路径参数
参数说明：
参数名	类型	是否必须	备注
id	number	必须	服务ID
请求参数样例：
text
/services/8
5.4.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 代表成功，0 代表失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": null}

5.5 添加家政服务
5.5.1 基本信息

请求路径：/services


请求方式：POST


接口描述：该接口用于添加新的家政服务（管理端操作）

5.5.2 请求参数
格式：application/json
参数说明：
参数名	类型	是否必须	备注
categoryId	number	必须	所属分类ID
name	string	必须	服务名称
price	number	必须	服务价格
unit	string	否	计价单位，默认"次"
description	string	否	服务详情描述
coverImage	string	否	封面图片路径
images	array	否	详情图片路径数组
status	number	否	状态，默认 1（上架）
请求参数样例：
json
{  "categoryId": 3,  "name": "冰箱维修",  "price": 200.00,  "unit": "次",  "description": "专业冰箱不制冷、漏水、异响等故障维修",  "coverImage": "/uploads/service/fridge_repair.jpg",  "images": ["/uploads/service/fridge_1.jpg", "/uploads/service/fridge_2.jpg"],  "status": 1}
5.5.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 代表成功，0 代表失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": null}

5.6 根据 ID 查询家政服务详情
5.6.1 基本信息

请求路径：/services/{id}


请求方式：GET


接口描述：该接口用于根据 ID 查询单个家政服务的详细信息，包含分类名称、评价列表等（用户端/管理端通用）

5.6.2 请求参数
参数格式：路径参数
参数说明：
参数名	类型	是否必须	备注
id	number	必须	服务ID
请求参数样例：
text
/services/1
5.6.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 代表成功，0 代表失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
├─ id	number	非必须	服务ID
├─ categoryId	number	非必须	分类ID
├─ categoryName	string	非必须	分类名称
├─ name	string	非必须	服务名称
├─ price	number	非必须	服务价格
├─ unit	string	非必须	计价单位
├─ description	string	非必须	服务详情描述
├─ coverImage	string	非必须	封面图片
├─ images	array	非必须	详情图片数组
├─ viewCount	number	非必须	浏览次数
├─ favoriteCount	number	非必须	收藏次数
├─ saleCount	number	非必须	销售次数
├─ status	number	非必须	状态
├─ evaluations	object[]	非必须	服务评价列表（最新几条）
├─ createdAt	string	非必须	创建时间
├─ updatedAt	string	非必须	修改时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "id": 1,    "categoryId": 3,    "categoryName": "家电维修",    "name": "洗衣机维修",    "price": 150.00,    "unit": "次",    "description": "提供洗衣机故障检测、维修、保养等服务。",    "coverImage": "/uploads/service/washer_repair.jpg",    "images": ["/uploads/service/washer_1.jpg", "/uploads/service/washer_2.jpg"],    "viewCount": 89,    "favoriteCount": 37,    "saleCount": 1,    "status": 1,    "evaluations": [      {        "id": 1,        "userName": "小码",        "rating": 5,        "content": "师傅技术很好，洗衣机修好了，服务态度也很棒！",        "createdAt": "2025-12-22T17:35:00"      }    ],    "createdAt": "2025-12-01T09:00:00",    "updatedAt": "2025-12-22T17:35:00"  }}

5.7 修改家政服务信息
5.7.1 基本信息

请求路径：/services


请求方式：PUT


接口描述：该接口用于修改家政服务数据（管理端操作）

5.7.2 请求参数
格式：application/json
参数说明：
参数名	类型	是否必须	备注
id	number	必须	服务ID
categoryId	number	否	所属分类ID
name	string	否	服务名称
price	number	否	服务价格
unit	string	否	计价单位
description	string	否	服务描述
coverImage	string	否	封面图片路径
images	array	否	详情图片数组
status	number	否	状态（1-上架，0-下架）
请求参数样例：
json
{  "id": 1,  "price": 160.00,  "description": "提供洗衣机深度检测、维修、保养、清洗等服务。"}
5.7.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 代表成功，0 代表失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": null}

5.8 切换家政服务上下架状态
5.8.1 基本信息

请求路径：/services/{id}/status


请求方式：PATCH


接口描述：该接口用于切换家政服务的上架/下架状态（管理端操作）

5.8.2 请求参数
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
id	number	必须	服务ID（路径参数）
status	number	必须	状态（1-上架，0-下架）
请求参数样例：
text
PATCH /services/1/statusContent-Type: application/json{  "status": 0}
5.8.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
响应数据样例：
json
{  "code": 1,  "msg": "服务已下架",  "data": null}

5.9 收藏/取消收藏家政服务
5.9.1 基本信息

请求路径：/services/{id}/favorite


请求方式：POST


接口描述：该接口用于用户收藏或取消收藏指定服务（需登录）

5.9.2 请求参数
参数格式：路径参数 + application/json
参数说明：
参数名	类型	是否必须	备注
id	number	必须	服务ID（路径参数）
action	string	必须	操作类型："add" 收藏，"remove" 取消收藏
请求参数样例：
text
POST /services/1/favoriteContent-Type: application/json{  "action": "add"}
5.9.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据（如当前收藏状态）
响应数据样例：
json
{  "code": 1,  "msg": "收藏成功",  "data": {    "isFavorited": true  }}

5.10 查询用户收藏的服务列表
5.10.1 基本信息

请求路径：/user/favorites


请求方式：GET


接口描述：该接口用于查询当前登录用户的收藏服务列表（分页）

5.10.2 请求参数
参数格式：queryString
参数说明：
参数名称	是否必须	示例	备注
page	是	1	页码
pageSize	是	12	每页记录数
请求数据样例：
text
/user/favorites?page=1&pageSize=12
5.10.3 响应数据
参数格式：application/json
参数说明：
名称	类型	是否必须	备注
code	number	必须	响应码
msg	string	非必须	提示信息
data	object	必须	返回的数据
├─ total	number	必须	总记录数
├─ rows	object[]	必须	数据列表（服务基本信息）
响应数据样例同 5.2.3。
