7.1 管理端 - 分配记录分页查询
7.1.1 基本信息
请求路径：/admin/assignments/page

请求方式：GET

接口描述：管理员分页查看所有订单分配记录，支持按订单号、用户、服务者、服务名称、状态等条件筛选，对应管理后台“服务预约订单”列表

7.1.2 请求参数
参数格式：queryString

参数名称	是否必须	示例	备注
orderNo	否	ORD202512	订单编号（模糊）
userName	否	小码	用户姓名（模糊）
serverName	否	张	服务者姓名（模糊）
serviceName	否	空调	服务名称（模糊）
status	否	1	分配状态：0-待付款，1-待分配，2-已完成
page	是	1	页码，默认 1
pageSize	是	10	每页记录数，默认 10
请求样例：

text
GET /admin/assignments/page?page=1&pageSize=10&status=1
7.1.3 响应数据
参数格式：application/json

名称	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	必须	分页数据
├─ total	number	必须	总记录数
├─ rows	object[]	必须	分配记录列表
├─ id	number	非必须	分配记录ID
├─ orderId	number	非必须	订单ID
├─ orderNo	string	非必须	订单编号
├─ userId	number	非必须	用户ID
├─ userName	string	非必须	用户姓名
├─ serviceName	string	非必须	服务名称
├─ serverId	number	非必须	服务者ID（未分配时为 null）
├─ serverName	string	非必须	服务者姓名
├─ appointmentTime	string	非必须	预约时间
├─ serviceStartTime	string	非必须	服务开始时间
├─ serviceEndTime	string	非必须	服务结束时间
├─ status	number	非必须	分配状态（0-待付款，1-待分配，2-已完成）
├─ statusText	string	非必须	状态文本
├─ assignedByName	string	非必须	分配人姓名
├─ assignedAt	string	非必须	分配时间
响应数据样例：

json
{
  "code": 1,
  "msg": "success",
  "data": {
    "total": 5,
    "rows": [
      {
        "id": 3,
        "orderId": 6,
        "orderNo": "ORD20251226001",
        "userId": 1,
        "userName": "小码",
        "serviceName": "空调维修",
        "serverId": 1,
        "serverName": "张丹枫",
        "appointmentTime": "2025-12-26 09:15:00",
        "serviceStartTime": "2025-12-27 14:00:00",
        "serviceEndTime": "2025-12-27 16:00:00",
        "status": 2,
        "statusText": "已完成",
        "assignedByName": "admin",
        "assignedAt": "2025-12-26 08:40:00"
      }
    ]
  }
}
7.2 管理端 - 根据分配记录ID查询详情
7.2.1 基本信息
请求路径：/admin/assignments/{id}

请求方式：GET

接口描述：管理员查看某条分配记录的详细信息，包含订单、用户、服务、服务者完整数据

7.2.2 请求参数
参数名	类型	是否必须	备注
id	number	必须	分配记录ID（路径参数）
7.2.3 响应数据
返回单条分配记录完整信息，除列表字段外，额外包含订单的详细地址、联系人电话等。
响应样例：

json
{
  "code": 1,
  "msg": "success",
  "data": {
    "id": 2,
    "orderId": 8,
    "orderNo": "ORD20251228001",
    "userId": 7,
    "userName": "孙八",
    "serviceName": "日常保洁服务",
    "servicePrice": 150.00,
    "quantity": 2,
    "totalAmount": 300.00,
    "contactName": "孙八",
    "contactPhone": "13566778899",
    "serviceAddress": "北京市大兴区黄村西大街10号",
    "serverId": 4,
    "serverName": "王大力",
    "serverPhone": "13912345678",
    "appointmentTime": "2025-12-28 09:00:00",
    "serviceStartTime": null,
    "serviceEndTime": null,
    "status": 1,
    "statusText": "待分配",
    "assignedBy": 2,
    "assignedByName": "manager01",
    "assignedAt": "2025-12-27 22:30:00"
  }
}
7.3 管理端 - 分配服务者（仅待分配状态可用）
7.3.1 基本信息
请求路径：/admin/assignments/{id}/assign

请求方式：PUT

接口描述：管理员为“待分配”状态的订单分配服务者，可同时更新预约时间。分配后状态仍为待分配（或可自动变为待服务，此处可设计），记录分配人和分配时间

7.3.2 请求参数
格式：application/json

参数名	类型	是否必须	备注
id	number	必须	分配记录ID（路径参数）
serverId	number	必须	服务者ID
appointmentTime	string	否	预约时间（不传则保持不变）
请求样例：

json
PUT /admin/assignments/2/assign
Content-Type: application/json

{
  "serverId": 4,
  "appointmentTime": "2025-12-28 09:00:00"
}
7.3.3 响应数据
json
{
  "code": 1,
  "msg": "分配成功",
  "data": null
}
7.4 管理端 - 取消分配（将服务者置空，状态退回待分配）
7.4.1 基本信息
请求路径：/admin/assignments/{id}/cancel

请求方式：PUT

接口描述：管理员将已分配的服务者移除，使订单恢复为待分配状态，以便重新分配其他服务者。仅待分配（已分配服务者）或已完成状态不可用

7.4.2 请求参数
无（路径参数 id）

7.4.3 响应数据
json
{
  "code": 1,
  "msg": "已取消分配",
  "data": null
}
7.5 服务者端 - 查看我的分配任务
7.5.1 基本信息
请求路径：/server/assignments/page

请求方式：GET

接口描述：服务者分页查看分配给自己的任务列表，支持按状态筛选

7.5.2 请求参数
参数名称	是否必须	示例	备注
status	否	1	分配状态（0-待付款，1-待分配，2-已完成），通常查询1和2
page	是	1	页码
pageSize	是	10	每页记录数
请求样例：

text
GET /server/assignments/page?page=1&pageSize=10&status=1
7.5.3 响应数据
名称	类型	是否必须	备注
code	number	必须	响应码
msg	string	非必须	提示信息
data	object	必须	分页数据
├─ total	number	必须	总记录数
├─ rows	object[]	必须	任务列表
├─ id	number	非必须	分配记录ID
├─ orderNo	string	非必须	订单编号
├─ serviceName	string	非必须	服务名称
├─ contactName	string	非必须	联系人
├─ contactPhone	string	非必须	联系电话
├─ serviceAddress	string	非必须	服务地址
├─ appointmentTime	string	非必须	预约时间
├─ serviceStartTime	string	非必须	服务开始时间
├─ serviceEndTime	string	非必须	服务结束时间
├─ status	number	非必须	状态
响应样例：

json
{
  "code": 1,
  "msg": "success",
  "data": {
    "total": 2,
    "rows": [
      {
        "id": 2,
        "orderNo": "ORD20251228001",
        "serviceName": "日常保洁服务",
        "contactName": "孙八",
        "contactPhone": "13566778899",
        "serviceAddress": "北京市大兴区黄村西大街10号",
        "appointmentTime": "2025-12-28 09:00:00",
        "serviceStartTime": null,
        "serviceEndTime": null,
        "status": 1
      }
    ]
  }
}
7.6 服务者端 - 更新服务时间（打卡）
7.6.1 基本信息
请求路径：/server/assignments/{id}/times

请求方式：PUT

接口描述：服务者记录实际服务开始或结束时间，需校验该分配属于当前服务者且状态为待分配

7.6.2 请求参数
格式：application/json

参数名	类型	是否必须	备注
id	number	必须	分配记录ID（路径参数）
serviceStartTime	string	否	服务开始时间（yyyy-MM-dd HH:mm:ss）
serviceEndTime	string	否	服务结束时间（yyyy-MM-dd HH:mm:ss）
请求样例（开始服务）：

json
PUT /server/assignments/2/times
Content-Type: application/json

{
  "serviceStartTime": "2025-12-28 09:05:00"
}
7.6.3 响应数据
json
{
  "code": 1,
  "msg": "时间更新成功",
  "data": null
}
7.7 服务者端 - 完成服务（状态变更为已完成）
7.7.1 基本信息
请求路径：/server/assignments/{id}/complete

请求方式：PUT

接口描述：服务者确认服务完成，将分配状态从“待分配”变更为“已完成”，同时可更新服务结束时间（若未更新）

7.7.2 请求参数
参数名	类型	是否必须	备注
id	number	必须	分配记录ID（路径参数）
serviceEndTime	string	否	服务结束时间
请求样例：

json
PUT /server/assignments/2/complete
Content-Type: application/json

{
  "serviceEndTime": "2025-12-28 11:00:00"
}
7.7.3 响应数据
json
{
  "code": 1,
  "msg": "服务已完成",
  "data": null
}
7.8 订单支付成功回调 - 更新分配记录状态
7.8.1 基本信息
请求路径：/internal/assignments/payment-callback

请求方式：POST

接口描述：由订单服务或支付回调调用，当订单支付成功后，将对应的分配记录状态从“待付款”改为“待分配”，允许后续分配服务者

7.8.2 请求参数
参数名	类型	是否必须	备注
orderId	number	必须	订单ID
请求样例：

json
POST /internal/assignments/payment-callback
Content-Type: application/json

{
  "orderId": 7
}
7.8.3 响应数据
json
{
  "code": 1,
  "msg": "状态已更新",
  "data": null
}