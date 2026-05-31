8. 充值记录管理模块接口文档
8.1 用户端 - 我的充值记录分页查询
8.1.1 基本信息

请求路径：/user/recharges/page


请求方式：GET


接口描述：该接口用于当前登录用户查询自己的充值记录列表，支持按状态筛选

8.1.2 请求参数
参数格式：queryString
参数说明：
参数名称	是否必须	示例	备注
status	否	1	状态（0-待支付，1-支付成功，2-支付失败，3-已关闭）
page	是	1	页码，默认 1
pageSize	是	10	每页记录数，默认 10
请求数据样例：
text
/user/recharges/page?page=1&pageSize=10/user/recharges/page?status=1&page=1&pageSize=10
8.1.3 响应数据
参数格式：application/json
参数说明：
名称	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	必须	返回的数据
├─ total	number	必须	总记录数
├─ rows	object[]	必须	数据列表
├─ id	number	非必须	记录ID
├─ rechargeNo	string	非必须	充值订单号
├─ amount	number	非必须	充值金额
├─ paymentMethod	string	非必须	支付方式（微信支付/支付宝）
├─ status	number	非必须	状态
├─ statusText	string	非必须	状态文本
├─ paidAt	string	非必须	支付成功时间
├─ createdAt	string	非必须	创建时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "total": 2,    "rows": [      {        "id": 1,        "rechargeNo": "200489612752069634",        "amount": 2000.00,        "paymentMethod": "微信支付",        "status": 1,        "statusText": "支付成功",        "paidAt": "2025-12-27T20:44:27",        "createdAt": "2025-12-27T20:44:21"      },      {        "id": 2,        "rechargeNo": "200489612752069635",        "amount": 500.00,        "paymentMethod": "支付宝",        "status": 1,        "statusText": "支付成功",        "paidAt": "2025-12-20T11:00:00",        "createdAt": "2025-12-20T10:55:00"      }    ]  }}

8.2 用户端 - 创建充值订单
8.2.1 基本信息

请求路径：/user/recharges


请求方式：POST


接口描述：该接口用于用户发起充值，创建充值订单记录，并返回支付所需参数（如微信/支付宝预支付信息）

8.2.2 请求参数
格式：application/json
参数说明：
参数名	类型	是否必须	备注
amount	number	必须	充值金额
paymentMethod	string	必须	支付方式：wechat（微信支付）、alipay（支付宝）
请求参数样例：
json
{  "amount": 200.00,  "paymentMethod": "wechat"}
8.2.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据，包含支付参数
├─ rechargeNo	string	非必须	充值订单号
├─ payParams	object	非必须	第三方支付所需参数（签名、时间戳等）
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "rechargeNo": "200489612752069642",    "payParams": {      "appId": "wx1234567890",      "timeStamp": "1735296000",      "nonceStr": "abc123",      "package": "prepay_id=wx123456",      "signType": "MD5",      "paySign": "signature"    }  }}

8.3 管理端 - 充值记录分页查询
8.3.1 基本信息

请求路径：/admin/recharges/page


请求方式：GET


接口描述：该接口用于管理端查看所有用户的充值记录，支持多条件筛选

8.3.2 请求参数
参数格式：queryString
参数说明：
参数名称	是否必须	示例	备注
rechargeNo	否	20048961	充值订单号（模糊）
username	否	xiao	用户名（模糊）
paymentMethod	否	微信支付	支付方式
status	否	1	状态
startTime	否	2025-12-01	创建开始时间
endTime	否	2025-12-31	创建结束时间
page	是	1	页码
pageSize	是	10	每页记录数
请求数据样例：
text
/admin/recharges/page?page=1&pageSize=10/admin/recharges/page?paymentMethod=微信支付&status=1&page=1&pageSize=10
8.3.3 响应数据
参数格式：application/json
参数说明：在用户端字段基础上增加用户信息字段
名称	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	必须	返回的数据
├─ total	number	必须	总记录数
├─ rows	object[]	必须	数据列表
├─ id	number	非必须	记录ID
├─ rechargeNo	string	非必须	充值订单号
├─ userId	number	非必须	用户ID
├─ username	string	非必须	用户名
├─ amount	number	非必须	充值金额
├─ paymentMethod	string	非必须	支付方式
├─ status	number	非必须	状态
├─ statusText	string	非必须	状态文本
├─ paidAt	string	非必须	支付成功时间
├─ createdAt	string	非必须	创建时间
├─ updatedAt	string	非必须	更新时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "total": 8,    "rows": [      {        "id": 1,        "rechargeNo": "200489612752069634",        "userId": 1,        "username": "xiaoma",        "amount": 2000.00,        "paymentMethod": "微信支付",        "status": 1,        "statusText": "支付成功",        "paidAt": "2025-12-27T20:44:27",        "createdAt": "2025-12-27T20:44:21",        "updatedAt": "2025-12-27T20:44:27"      }    ]  }}

8.4 管理端 - 手动确认充值（异常处理）
8.4.1 基本信息

请求路径：/admin/recharges/{id}/confirm


请求方式：PUT


接口描述：该接口用于管理员手动将待支付状态的充值订单标记为支付成功（通常用于处理支付回调异常的情况）

8.4.2 请求参数
参数格式：路径参数
参数名	类型	是否必须	备注
id	number	必须	充值记录ID
请求参数样例：
text
PUT /admin/recharges/8/confirm
8.4.3 响应数据
参数格式：application/json
响应数据样例：
json
{  "code": 1,  "msg": "充值状态已手动确认为成功",  "data": null}

8.5 支付回调通知接口（三方调用）
8.5.1 基本信息

请求路径：/payment/callback/{channel}


请求方式：POST


接口描述：该接口用于接收微信支付或支付宝的异步回调通知，更新充值订单状态并增加用户余额

8.5.2 请求参数
参数格式：路径参数 + 原生回调报文（xml/json）
参数名	类型	是否必须	备注
channel	string	必须	支付渠道：wechat 或 alipay（路径参数）
请求数据样例（微信支付回调 XML 示例）：
xml
<xml>  <return_code>SUCCESS</return_code>  <out_trade_no>200489612752069634</out_trade_no>  ...</xml>
8.5.3 响应数据
返回给支付平台的确认报文（通常为 SUCCESS 或 FAILURE），不采用统一 Result 格式。
