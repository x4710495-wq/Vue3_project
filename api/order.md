6. 服务预约订单管理模块接口文档
6.1 用户端 - 我的订单分页查询
6.1.1 基本信息

请求路径：/user/orders/page


请求方式：GET


接口描述：该接口用于当前登录用户查询自己的订单列表，支持按状态筛选

6.1.2 请求参数
参数格式：queryString
参数说明：
参数名称	是否必须	示例	备注
status	否	2	订单状态（0-待支付，1-待服务，2-已完成，3-已取消）
page	是	1	页码，默认 1
pageSize	是	10	每页记录数，默认 10
请求数据样例：
text
/user/orders/page?page=1&pageSize=10/user/orders/page?status=2&page=1&pageSize=10
6.1.3 响应数据
参数格式：application/json
参数说明：
名称	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	必须	返回的数据
├─ total	number	必须	总记录数
├─ rows	object[]	必须	数据列表
├─ id	number	非必须	订单ID
├─ orderNo	string	非必须	订单编号
├─ serviceName	string	非必须	服务名称
├─ servicePrice	number	非必须	服务单价
├─ quantity	number	非必须	数量
├─ totalAmount	number	非必须	订单总金额
├─ appointmentTime	string	非必须	预约时间
├─ status	number	非必须	订单状态
├─ statusText	string	非必须	状态文本
├─ createdAt	string	非必须	下单时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "total": 6,    "rows": [      {        "id": 6,        "orderNo": "ORD20251226001",        "serviceName": "空调维修",        "servicePrice": 180.00,        "quantity": 1,        "totalAmount": 180.00,        "appointmentTime": "2025-12-26T09:15:00",        "status": 2,        "statusText": "已完成",        "createdAt": "2025-12-26T08:30:00"      }    ]  }}

6.2 用户端 - 预约服务（创建订单）
6.2.1 基本信息

请求路径：/user/orders


请求方式：POST


接口描述：该接口用于用户预约家政服务，创建新订单，并扣减账户余额（需支付密码或直接余额支付）

6.2.2 请求参数
格式：application/json
参数说明：
参数名	类型	是否必须	备注
serviceId	number	必须	服务ID
quantity	number	必须	服务数量
appointmentTime	string	必须	预约时间（格式：yyyy-MM-dd HH:mm:ss）
contactName	string	必须	联系人姓名
contactPhone	string	必须	联系人电话
serviceAddress	string	必须	服务地址
remark	string	否	备注（最多500字）
请求参数样例：
json
{  "serviceId": 1,  "quantity": 1,  "appointmentTime": "2025-12-28 14:00:00",  "contactName": "小码",  "contactPhone": "13688888888",  "serviceAddress": "北京市朝阳区某某小区1号楼101室",  "remark": "滚筒洗衣机不脱水"}
6.2.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据（包含订单编号等）
├─ orderId	number	非必须	订单ID
├─ orderNo	string	非必须	订单编号
响应数据样例：
json
{  "code": 1,  "msg": "预约成功",  "data": {    "orderId": 9,    "orderNo": "ORD20251228002"  }}

6.3 用户端 - 取消订单
6.3.1 基本信息

请求路径：/user/orders/{id}/cancel


请求方式：PUT


接口描述：该接口用于用户取消未完成的订单（仅待支付或待服务状态可取消），取消后自动退款至账户余额

6.3.2 请求参数
参数格式：路径参数 + application/json
参数说明：
参数名	类型	是否必须	备注
id	number	必须	订单ID（路径参数）
cancelReason	string	否	取消原因
请求参数样例：
text
PUT /user/orders/7/cancelContent-Type: application/json{  "cancelReason": "时间冲突，需要改期"}
6.3.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
响应数据样例：
json
{  "code": 1,  "msg": "订单已取消，退款已原路返回",  "data": null}

6.4 用户端 - 订单详情查询
6.4.1 基本信息

请求路径：/user/orders/{id}


请求方式：GET


接口描述：该接口用于用户查询自己订单的详细信息

6.4.2 请求参数
参数格式：路径参数
参数说明：
参数名	类型	是否必须	备注
id	number	必须	订单ID
请求参数样例：
text
/user/orders/6
6.4.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
├─ id	number	非必须	订单ID
├─ orderNo	string	非必须	订单编号
├─ serviceId	number	非必须	服务ID
├─ serviceName	string	非必须	服务名称
├─ servicePrice	number	非必须	服务单价
├─ quantity	number	非必须	数量
├─ totalAmount	number	非必须	总金额
├─ contactName	string	非必须	联系人
├─ contactPhone	string	非必须	联系电话
├─ serviceAddress	string	非必须	服务地址
├─ appointmentTime	string	非必须	预约时间
├─ remark	string	非必须	备注
├─ status	number	非必须	订单状态
├─ statusText	string	非必须	状态文本
├─ cancelReason	string	非必须	取消原因（仅取消时返回）
├─ serverInfo	object	非必须	分配的服务者信息（已分配时返回）
├─ ├─ realName	string	非必须	服务者姓名
├─ ├─ phone	string	非必须	服务者电话
├─ createdAt	string	非必须	下单时间
├─ updatedAt	string	非必须	更新时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "id": 6,    "orderNo": "ORD20251226001",    "serviceId": 2,    "serviceName": "空调维修",    "servicePrice": 180.00,    "quantity": 1,    "totalAmount": 180.00,    "contactName": "小码",    "contactPhone": "13688888888",    "serviceAddress": "北京市朝阳区某某小区1号楼101室",    "appointmentTime": "2025-12-26T09:15:00",    "remark": "空调不制冷",    "status": 2,    "statusText": "已完成",    "serverInfo": {      "realName": "张丹枫",      "phone": "13800138003"    },    "createdAt": "2025-12-26T08:30:00",    "updatedAt": "2025-12-26T11:20:00"  }}

6.5 管理端 - 订单分页查询
6.5.1 基本信息

请求路径：/admin/orders/page


请求方式：GET


接口描述：该接口用于管理端查询所有订单列表，支持多条件筛选

6.5.2 请求参数
参数格式：queryString
参数说明：
参数名称	是否必须	示例	备注
orderNo	否	ORD20251226	订单编号（模糊）
contactName	否	小码	联系人（模糊）
contactPhone	否	136	联系电话（模糊）
status	否	1	订单状态
startTime	否	2025-12-01	预约开始时间
endTime	否	2025-12-31	预约结束时间
page	是	1	页码
pageSize	是	10	每页记录数
请求数据样例：
text
/admin/orders/page?page=1&pageSize=10/admin/orders/page?status=1&contactName=小码&page=1&pageSize=10
6.5.3 响应数据
参数格式：application/json
参数说明同 6.1.3，额外包含联系人、地址等敏感信息（管理端可见）。
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "total": 8,    "rows": [      {        "id": 8,        "orderNo": "ORD20251228001",        "serviceName": "日常保洁服务",        "servicePrice": 150.00,        "quantity": 2,        "totalAmount": 300.00,        "contactName": "孙八",        "contactPhone": "13566778899",        "serviceAddress": "北京市大兴区黄村西大街10号",        "appointmentTime": "2025-12-28T09:00:00",        "status": 1,        "statusText": "待服务",        "createdAt": "2025-12-27T22:10:00"      }    ]  }}

6.6 管理端 - 订单详情查询
6.6.1 基本信息

请求路径：/admin/orders/{id}


请求方式：GET


接口描述：该接口用于管理端查看订单完整详情，包含分配记录

6.6.2 请求参数
参数格式：路径参数
参数名	类型	是否必须	备注
id	number	必须	订单ID
6.6.3 响应数据
在用户端详情基础上，增加分配记录列表字段 assignments。
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "id": 6,    "orderNo": "ORD20251226001",    "...": "...",    "assignments": [      {        "id": 6,        "serverId": 1,        "serverName": "张丹枫",        "status": 1,        "assignedBy": 1,        "assignedByName": "admin"      }    ]  }}

6.7 管理端 - 订单分配服务者
6.7.1 基本信息

请求路径：/admin/orders/{id}/assign


请求方式：POST


接口描述：该接口用于为指定订单分配服务者（可改派，旧分配记录置为失效）

6.7.2 请求参数
参数格式：路径参数 + application/json
参数名	类型	是否必须	备注
id	number	必须	订单ID（路径参数）
serverId	number	必须	服务者ID
appointmentTime	string	必须	预约时间（yyyy-MM-dd HH:mm:ss）
请求参数样例：
text
POST /admin/orders/8/assign Content-Type: application/json
{  "serverId": 2,  "appointmentTime": "2025-12-26 14:00:00"}
6.7.3 响应数据
参数格式：application/json
响应数据样例：
json
{  "code": 1,  "msg": "分配成功",  "data": null}

6.8 服务者端 - 查看分配给自己的订单
6.8.1 基本信息

请求路径：/server/orders/page


请求方式：GET


接口描述：该接口用于服务者查看分配给自己的订单列表，支持按状态筛选

6.8.2 请求参数
参数格式：queryString
参数名称	是否必须	示例	备注
status	否	1	订单状态
page	是	1	页码
pageSize	是	10	每页记录数
6.8.3 响应数据
参数格式同用户端订单列表，额外增加用户联系信息。

6.9 服务者端 - 更新订单服务状态
6.9.1 基本信息

请求路径：/server/orders/{id}/status


请求方式：PUT


接口描述：该接口用于服务者更新订单状态（如开始服务、服务完成等）

6.9.2 请求参数
参数格式：路径参数 + application/json
参数名	类型	是否必须	备注
id	number	必须	订单ID（路径参数）
status	number	必须	目标状态（1-待服务，2-已完成）
请求参数样例：
text
PUT /server/orders/8/statusContent-Type: application/json{  "status": 2}
6.9.3 响应数据
响应数据样例：
json
{  "code": 1,  "msg": "状态更新成功",  "data": null}
