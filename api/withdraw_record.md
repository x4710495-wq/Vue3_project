9.1 服务者端 - 我的提现记录分页查询
9.1.1 基本信息

请求路径：/server/withdraws/page


请求方式：GET


接口描述：该接口用于当前登录服务者查询自己的提现记录列表，支持按状态筛选

9.1.2 请求参数
参数格式：queryString
参数说明：
参数名称	是否必须	示例	备注
status	否	1	状态（0-待审核，1-审核通过待打款，2-已打款，3-已拒绝）
page	是	1	页码，默认 1
pageSize	是	10	每页记录数，默认 10
请求数据样例：
text
/server/withdraws/page?page=1&pageSize=10/server/withdraws/page?status=0&page=1&pageSize=10
9.1.3 响应数据
参数格式：application/json
参数说明：
名称	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	必须	返回的数据
├─ total	number	必须	总记录数
├─ rows	object[]	必须	数据列表
├─ id	number	非必须	提现记录ID
├─ withdrawNo	string	非必须	提现单号
├─ amount	number	非必须	提现金额
├─ status	number	非必须	状态
├─ statusText	string	非必须	状态文本
├─ auditRemark	string	非必须	审核备注（拒绝原因）
├─ applyAt	string	非必须	申请时间
├─ auditAt	string	非必须	审核时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "total": 5,    "rows": [      {        "id": 4,        "withdrawNo": "WD20251225001",        "amount": 300.00,        "status": 0,        "statusText": "待审核",        "applyAt": "2025-12-25T08:00:00",        "auditAt": null      },      {        "id": 1,        "withdrawNo": "WD20251215001",        "amount": 200.00,        "status": 2,        "statusText": "已打款",        "applyAt": "2025-12-15T09:00:00",        "auditAt": "2025-12-15T14:00:00"      }    ]  }}

9.2 服务者端 - 申请提现
9.2.1 基本信息

请求路径：/server/withdraws


请求方式：POST


接口描述：该接口用于服务者提交提现申请，系统校验余额是否足够、是否有待审核的提现申请等

9.2.2 请求参数
格式：application/json
参数说明：
参数名	类型	是否必须	备注
amount	number	必须	提现金额，需小于等于账户可用余额
remark	string	否	提现备注（如支付宝账号、银行卡号等，页面未体现，但可预留）
请求参数样例：
json
{  "amount": 300.00}
9.2.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
├─ withdrawNo	string	非必须	提现单号
响应数据样例：
json
{  "code": 1,  "msg": "提现申请已提交，请等待审核",  "data": {    "withdrawNo": "WD20251228001"  }}

9.3 服务者端 - 提现详情查询
9.3.1 基本信息

请求路径：/server/withdraws/{id}


请求方式：GET


接口描述：该接口用于服务者查询单条提现记录的详细信息

9.3.2 请求参数
参数格式：路径参数
参数名	类型	是否必须	备注
id	number	必须	提现记录ID
请求参数样例：
text
/server/withdraws/4
9.3.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
├─ id	number	非必须	记录ID
├─ withdrawNo	string	非必须	提现单号
├─ amount	number	非必须	提现金额
├─ status	number	非必须	状态
├─ statusText	string	非必须	状态文本
├─ auditRemark	string	非必须	审核备注
├─ paymentEvidence	string	非必须	打款凭证图片（仅已打款时返回）
├─ applyAt	string	非必须	申请时间
├─ auditAt	string	非必须	审核时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "id": 1,    "withdrawNo": "WD20251215001",    "amount": 200.00,    "status": 2,    "statusText": "已打款",    "auditRemark": "已打款",    "paymentEvidence": "/uploads/payment/evidence1.jpg",    "applyAt": "2025-12-15T09:00:00",    "auditAt": "2025-12-15T14:00:00"  }}

9.4 管理端 - 提现记录分页查询
9.4.1 基本信息

请求路径：/admin/withdraws/page


请求方式：GET


接口描述：该接口用于管理端查看所有服务者的提现记录，支持多条件筛选

9.4.2 请求参数
参数格式：queryString
参数说明：
参数名称	是否必须	示例	备注
withdrawNo	否	WD202512	提现单号（模糊）
realName	否	张	服务者姓名（模糊）
phone	否	138	服务者电话（模糊）
status	否	0	状态（0-待审核，1-审核通过待打款，2-已打款，3-已拒绝）
startTime	否	2025-12-01	申请开始时间
endTime	否	2025-12-31	申请结束时间
page	是	1	页码
pageSize	是	10	每页记录数
请求数据样例：
text
/admin/withdraws/page?page=1&pageSize=10/admin/withdraws/page?status=0&realName=张&page=1&pageSize=10
9.4.3 响应数据
参数格式：application/json
参数说明：在服务者端字段基础上增加服务者信息字段
名称	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	必须	返回的数据
├─ total	number	必须	总记录数
├─ rows	object[]	必须	数据列表
├─ id	number	非必须	记录ID
├─ withdrawNo	string	非必须	提现单号
├─ serverId	number	非必须	服务者ID
├─ realName	string	非必须	服务者姓名
├─ phone	string	非必须	服务者电话
├─ amount	number	非必须	提现金额
├─ status	number	非必须	状态
├─ statusText	string	非必须	状态文本
├─ auditRemark	string	非必须	审核备注
├─ applyAt	string	非必须	申请时间
├─ auditAt	string	非必须	审核时间
├─ auditByName	string	非必须	审核人姓名
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "total": 5,    "rows": [      {        "id": 4,        "withdrawNo": "WD20251225001",        "serverId": 1,        "realName": "张丹枫",        "phone": "13800138003",        "amount": 300.00,        "status": 0,        "statusText": "待审核",        "applyAt": "2025-12-25T08:00:00",        "auditAt": null,        "auditByName": null      }    ]  }}

9.5 管理端 - 提现审核
9.5.1 基本信息

请求路径：/admin/withdraws/{id}/audit


请求方式：PUT


接口描述：该接口用于管理员对提现申请进行审核（通过或拒绝）

9.5.2 请求参数
参数格式：路径参数 + application/json
参数名	类型	是否必须	备注
id	number	必须	提现记录ID（路径参数）
status	number	必须	审核结果：1-通过（待打款），3-拒绝
auditRemark	string	否	审核备注（拒绝时建议填写原因）
请求参数样例：
text
PUT /admin/withdraws/4/auditContent-Type: application/json{  "status": 1,  "auditRemark": "审核通过"}
9.5.3 响应数据
参数格式：application/json
响应数据样例：
json
{  "code": 1,  "msg": "审核成功",  "data": null}

9.6 管理端 - 确认打款
9.6.1 基本信息

请求路径：/admin/withdraws/{id}/pay


请求方式：PUT


接口描述：该接口用于管理员对已审核通过的提现申请进行打款确认（可上传打款凭证）

9.6.2 请求参数
参数格式：路径参数 + application/json
参数名	类型	是否必须	备注
id	number	必须	提现记录ID（路径参数）
paymentEvidence	string	否	打款凭证图片路径
请求参数样例：
text
PUT /admin/withdraws/1/payContent-Type: application/json{  "paymentEvidence": "/uploads/payment/evidence1.jpg"}
9.6.3 响应数据
参数格式：application/json
响应数据样例：
json
{  "code": 1,  "msg": "打款成功，提现已完成",  "data": null}

9.7 管理端 - 提现详情查询
9.7.1 基本信息

请求路径：/admin/withdraws/{id}


请求方式：GET


接口描述：该接口用于管理端查看单条提现记录的完整详情，包含服务者信息和审核人信息

9.7.2 请求参数
参数格式：路径参数
参数名	类型	是否必须	备注
id	number	必须	提现记录ID
9.7.3 响应数据
参数格式：application/json
参数说明：在 9.3 服务者详情基础上，增加服务者详细信息、审核人信息等
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "id": 1,    "withdrawNo": "WD20251215001",    "serverId": 1,    "realName": "张丹枫",    "phone": "13800138003",    "amount": 200.00,    "status": 2,    "statusText": "已打款",    "auditRemark": "已打款",    "paymentEvidence": "/uploads/payment/evidence1.jpg",    "applyAt": "2025-12-15T09:00:00",    "auditAt": "2025-12-15T14:00:00",    "auditBy": 1,    "auditByName": "admin"  }}
