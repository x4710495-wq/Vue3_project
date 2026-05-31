12. 收藏管理模块接口文档
12.1 用户端 - 收藏/取消收藏服务
12.1.1 基本信息

请求路径：/user/favorites


请求方式：POST


接口描述：该接口用于用户收藏或取消收藏指定的家政服务。若已收藏则取消，若未收藏则添加

12.1.2 请求参数
格式：application/json
参数说明：
参数名	类型	是否必须	备注
serviceId	number	必须	服务ID
请求参数样例：
json
{  "serviceId": 2}
12.1.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
├─ isFavorited	boolean	非必须	操作后的收藏状态（true-已收藏，false-未收藏）
响应数据样例：
json
{  "code": 1,  "msg": "收藏成功",  "data": {    "isFavorited": true  }}
或取消收藏时：
json
{  "code": 1,  "msg": "已取消收藏",  "data": {    "isFavorited": false  }}

12.2 用户端 - 查看我的收藏列表
12.2.1 基本信息

请求路径：/user/favorites/page


请求方式：GET


接口描述：该接口用于当前登录用户分页查询自己的收藏服务列表

12.2.2 请求参数
参数格式：queryString
参数名称	是否必须	示例	备注
page	是	1	页码，默认 1
pageSize	是	12	每页记录数，默认 12
请求数据样例：
text
/user/favorites/page?page=1&pageSize=12
12.2.3 响应数据
参数格式：application/json
参数说明：
名称	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	必须	返回的数据
├─ total	number	必须	总记录数
├─ rows	object[]	必须	收藏服务列表
├─ id	number	非必须	收藏记录ID（可选）
├─ serviceId	number	非必须	服务ID
├─ serviceName	string	非必须	服务名称
├─ price	number	非必须	服务价格
├─ unit	string	非必须	计价单位
├─ coverImage	string	非必须	封面图片
├─ viewCount	number	非必须	浏览次数
├─ favoriteCount	number	非必须	收藏次数
├─ createdAt	string	非必须	收藏时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "total": 2,    "rows": [      {        "id": 1,        "serviceId": 2,        "serviceName": "空调维修",        "price": 180.00,        "unit": "次",        "coverImage": "/uploads/service/ac_repair.jpg",        "viewCount": 145,        "favoriteCount": 91,        "createdAt": "2025-12-20T15:30:00"      },      {        "id": 2,        "serviceId": 1,        "serviceName": "洗衣机维修",        "price": 150.00,        "unit": "次",        "coverImage": "/uploads/service/washer_repair.jpg",        "viewCount": 89,        "favoriteCount": 37,        "createdAt": "2025-12-21T08:20:00"      }    ]  }}

12.3 用户端 - 检查服务是否已收藏
12.3.1 基本信息

请求路径：/user/favorites/check


请求方式：GET


接口描述：该接口用于用户查看某个服务是否已被自己收藏（通常用于服务详情页判断按钮状态）

12.3.2 请求参数
参数格式：queryString
参数名称	是否必须	示例	备注
serviceId	是	2	服务ID
请求数据样例：
text
/user/favorites/check?serviceId=2
12.3.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
├─ isFavorited	boolean	必须	是否已收藏
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "isFavorited": true  }}

12.4 管理端 - 收藏统计查询（按服务）
12.4.1 基本信息

请求路径：/admin/favorites/statistics


请求方式：GET


接口描述：该接口用于管理端查看各服务的收藏人数统计，支持排序和分页

12.4.2 请求参数
参数格式：queryString
参数名称	是否必须	示例	备注
serviceName	否	空调	服务名称（模糊）
orderBy	否	favoriteCount	排序字段，默认按收藏数降序
page	是	1	页码
pageSize	是	10	每页记录数
请求数据样例：
text
/admin/favorites/statistics?page=1&pageSize=10&orderBy=favoriteCount
12.4.3 响应数据
参数格式：application/json
参数说明：
名称	类型	是否必须	备注
code	number	必须	响应码
msg	string	非必须	提示信息
data	object	必须	返回的数据
├─ total	number	必须	总记录数
├─ rows	object[]	必须	统计数据列表
├─ serviceId	number	非必须	服务ID
├─ serviceName	string	非必须	服务名称
├─ favoriteCount	number	非必须	收藏人数
├─ categoryName	string	非必须	所属分类
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "total": 8,    "rows": [      {        "serviceId": 2,        "serviceName": "空调维修",        "favoriteCount": 91,        "categoryName": "家电维修"      },      {        "serviceId": 1,        "serviceName": "洗衣机维修",        "favoriteCount": 37,        "categoryName": "家电维修"      }    ]  }}

12.5 管理端 - 批量删除用户收藏（清理异常数据）
12.5.1 基本信息

請求路径：/admin/favorites/batch-delete


请求方式：DELETE


接口描述：该接口用于管理员根据用户ID或服务ID批量删除收藏记录（如清理已下架服务的无效收藏）

12.5.2 请求参数
格式：application/json
参数名	类型	是否必须	备注
userId	number	否	用户ID（与serviceId至少填一个）
serviceId	number	否	服务ID（与userId至少填一个）
请求参数样例：
json
{  "serviceId": 8}
12.5.3 响应数据
参数格式：application/json
响应数据样例：
json
{  "code": 1,  "msg": "已删除 3 条收藏记录",  "data": {    "deletedCount": 3  }}
