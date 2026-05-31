11. 服务评价管理模块接口文档
11.1 用户端 - 提交服务评价
11.1.1 基本信息

请求路径：/user/evaluations


请求方式：POST


接口描述：该接口用于用户在订单完成后对服务进行评价，包含评分、文字内容和图片

11.1.2 请求参数
格式：application/json
参数说明：
参数名	类型	是否必须	备注
orderId	number	必须	订单ID（评价与订单一一对应）
rating	number	必须	评分（1-5星）
content	string	否	评价内容（最多500字）
images	array	否	评价图片路径数组（最多3张）
请求参数样例：
json
{  "orderId": 6,  "rating": 5,  "content": "师傅技术很好，洗衣机修好了，服务态度也很棒！",  "images": []}
11.1.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
├─ evaluationId	number	非必须	评价ID
响应数据样例：
json
{  "code": 1,  "msg": "评价成功",  "data": {    "evaluationId": 1  }}

11.2 用户端 - 查询服务的评价列表
11.2.1 基本信息

请求路径：/services/{serviceId}/evaluations


请求方式：GET


接口描述：该接口用于用户端查看某个家政服务的评价列表（分页，仅显示状态为显示的评价）

11.2.2 请求参数
参数格式：路径参数 + queryString
参数名	类型	是否必须	备注
serviceId	number	必须	服务ID（路径参数）
page	是	1	页码，默认 1
pageSize	是	10	每页记录数，默认 10
请求数据样例：
text
/services/1/evaluations?page=1&pageSize=10
11.2.3 响应数据
参数格式：application/json
参数说明：
名称	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	必须	返回的数据
├─ total	number	必须	总记录数
├─ rows	object[]	必须	评价列表
├─ id	number	非必须	评价ID
├─ userName	string	非必须	评价用户昵称（如“小码”）
├─ rating	number	非必须	评分（1-5）
├─ content	string	非必须	评价内容
├─ images	array	非必须	评价图片数组
├─ createdAt	string	非必须	评价时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "total": 1,    "rows": [      {        "id": 1,        "userName": "小码",        "rating": 5,        "content": "师傅技术很好，洗衣机修好了，服务态度也很棒！",        "images": [],        "createdAt": "2025-12-22T17:35:00"      }    ]  }}

11.3 服务者端 - 查看自己的评价列表
11.3.1 基本信息

请求路径：/server/evaluations/page


请求方式：GET


接口描述：该接口用于服务者查看用户对自己的所有评价（分页）

11.3.2 请求参数
参数格式：queryString
参数名称	是否必须	示例	备注
page	是	1	页码
pageSize	是	10	每页记录数
请求数据样例：
text
/server/evaluations/page?page=1&pageSize=10
11.3.3 响应数据
参数格式：application/json
参数说明：与用户端评价列表结构类似，额外包含服务名称字段。
名称	类型	是否必须	备注
code	number	必须	响应码
msg	string	非必须	提示信息
data	object	必须	返回的数据
├─ total	number	必须	总记录数
├─ rows	object[]	必须	评价列表
├─ id	number	非必须	评价ID
├─ serviceName	string	非必须	服务名称
├─ userName	string	非必须	评价用户昵称
├─ rating	number	非必须	评分
├─ content	string	非必须	评价内容
├─ images	array	非必须	评价图片
├─ createdAt	string	非必须	评价时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "total": 3,    "rows": [      {        "id": 1,        "serviceName": "洗衣机维修",        "userName": "小码",        "rating": 5,        "content": "师傅技术很好，洗衣机修好了，服务态度也很棒！",        "images": [],        "createdAt": "2025-12-22T17:35:00"      }    ]  }}

11.4 管理端 - 评价分页查询
11.4.1 基本信息

请求路径：/admin/evaluations/page


请求方式：GET


接口描述：该接口用于管理端查看所有评价记录，支持按服务、用户、状态等条件筛选

11.4.2 请求参数
参数格式：queryString
参数说明：
参数名称	是否必须	示例	备注
serviceName	否	空调	服务名称（模糊）
userName	否	小码	评价用户（模糊）
serverName	否	张丹枫	被评价服务者（模糊）
status	否	1	状态（1-显示，0-隐藏）
startTime	否	2025-12-01	评价开始时间
endTime	否	2025-12-31	评价结束时间
page	是	1	页码
pageSize	是	10	每页记录数
请求数据样例：
text
/admin/evaluations/page?page=1&pageSize=10/admin/evaluations/page?status=1&serviceName=洗衣机&page=1&pageSize=10
11.4.3 响应数据
参数格式：application/json
参数说明：
名称	类型	是否必须	备注
code	number	必须	响应码
msg	string	非必须	提示信息
data	object	必须	返回的数据
├─ total	number	必须	总记录数
├─ rows	object[]	必须	评价列表
├─ id	number	非必须	评价ID
├─ orderId	number	非必须	订单ID
├─ serviceId	number	非必须	服务ID
├─ serviceName	string	非必须	服务名称
├─ userId	number	非必须	评价用户ID
├─ userName	string	非必须	评价用户昵称
├─ serverId	number	非必须	服务者ID
├─ serverName	string	非必须	服务者姓名
├─ rating	number	非必须	评分
├─ content	string	非必须	评价内容
├─ images	array	非必须	评价图片
├─ status	number	非必须	状态（1-显示，0-隐藏）
├─ createdAt	string	非必须	评价时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "total": 6,    "rows": [      {        "id": 1,        "orderId": 1,        "serviceId": 1,        "serviceName": "洗衣机维修",        "userId": 1,        "userName": "小码",        "serverId": 1,        "serverName": "张丹枫",        "rating": 5,        "content": "师傅技术很好，洗衣机修好了，服务态度也很棒！",        "images": [],        "status": 1,        "createdAt": "2025-12-22T17:35:00"      }    ]  }}

11.5 管理端 - 评价详情查询
11.5.1 基本信息

请求路径：/admin/evaluations/{id}


请求方式：GET


接口描述：该接口用于管理端查看单条评价的详细信息

11.5.2 请求参数
参数格式：路径参数
参数名	类型	是否必须	备注
id	number	必须	评价ID
11.5.3 响应数据
参数格式同 11.4.3 中单条数据结构。

11.6 管理端 - 隐藏/显示评价
11.6.1 基本信息

请求路径：/admin/evaluations/{id}/status


请求方式：PATCH


接口描述：该接口用于管理员切换评价的显示/隐藏状态（用于处理不当评价）

11.6.2 请求参数
参数格式：路径参数 + application/json
参数名	类型	是否必须	备注
id	number	必须	评价ID（路径参数）
status	number	必须	状态（1-显示，0-隐藏）
请求参数样例：
text
PATCH /admin/evaluations/1/statusContent-Type: application/json{  "status": 0}
11.6.3 响应数据
参数格式：application/json
响应数据样例：
json
{  "code": 1,  "msg": "评价已隐藏",  "data": null}

11.7 管理端 - 删除评价
11.7.1 基本信息

请求路径：/admin/evaluations/{id}


请求方式：DELETE


接口描述：该接口用于管理员物理删除评价记录（谨慎操作）

11.7.2 请求参数
参数格式：路径参数
参数名	类型	是否必须	备注
id	number	必须	评价ID
11.7.3 响应数据
json
{  "code": 1,  "msg": "删除成功",  "data": null}
