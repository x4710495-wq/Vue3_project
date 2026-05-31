10. 服务者认证管理模块接口文档
10.1 服务者端 - 提交认证申请
10.1.1 基本信息

请求路径：/server/certifications


请求方式：POST


接口描述：该接口用于服务者提交实名认证申请，上传身份证和资格证书等材料

10.1.2 请求参数
格式：application/json
参数说明：
参数名	类型	是否必须	备注
realName	string	必须	真实姓名
phone	string	必须	联系电话
address	string	必须	联系地址
idCardFront	string	必须	身份证正面图片路径
qualificationCert	string	否	资格证书图片路径
请求参数样例：
json
{  "realName": "张丹枫",  "phone": "13800138003",  "address": "北京市西城区某某大街78号",  "idCardFront": "/uploads/idcard/zhangdanfeng_front.jpg",  "qualificationCert": "/uploads/cert/zhangdanfeng_cert.jpg"}
10.1.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
├─ certificationId	number	非必须	认证申请ID
响应数据样例：
json
{  "code": 1,  "msg": "认证申请已提交，请等待审核",  "data": {    "certificationId": 7  }}

10.2 服务者端 - 查询我的认证申请状态
10.2.1 基本信息

请求路径：/server/certifications/status


请求方式：GET


接口描述：该接口用于服务者查看自己最新的认证申请状态及审核结果

10.2.2 请求参数
无（根据登录 token 获取当前服务者）
10.2.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	非必须	返回的认证信息
├─ id	number	非必须	认证申请ID
├─ realName	string	非必须	真实姓名
├─ phone	string	非必须	联系电话
├─ address	string	非必须	联系地址
├─ idCardFront	string	非必须	身份证正面图片
├─ qualificationCert	string	非必须	资格证书图片
├─ status	number	非必须	认证状态（0-待审核，1-审核通过，2-审核拒绝）
├─ statusText	string	非必须	状态文本
├─ auditRemark	string	非必须	审核备注（拒绝原因）
├─ applyAt	string	非必须	申请时间
├─ auditAt	string	非必须	审核时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "id": 1,    "realName": "张丹枫",    "phone": "13800138003",    "address": "北京市西城区某某大街78号",    "idCardFront": "/uploads/idcard/zhangdanfeng_front.jpg",    "qualificationCert": "/uploads/cert/zhangdanfeng_cert.jpg",    "status": 1,    "statusText": "审核通过",    "auditRemark": "认证通过",    "applyAt": "2025-12-01T09:00:00",    "auditAt": "2025-12-01T11:00:00"  }}

10.3 管理端 - 认证申请分页查询
10.3.1 基本信息

请求路径：/admin/certifications/page


請求方式：GET


接口描述：该接口用于管理端查看所有服务者的认证申请列表，支持按姓名、电话、状态筛选

10.3.2 请求参数
参数格式：queryString
参数说明：
参数名称	是否必须	示例	备注
realName	否	张	真实姓名（模糊匹配）
phone	否	138	联系电话（模糊匹配）
status	否	0	认证状态（0-待审核，1-审核通过，2-审核拒绝）
page	是	1	页码，默认 1
pageSize	是	10	每页记录数，默认 10
请求数据样例：
text
/admin/certifications/page?page=1&pageSize=10/admin/certifications/page?status=0&realName=张&page=1&pageSize=10
10.3.3 响应数据
参数格式：application/json
参数说明：
名称	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	必须	返回的数据
├─ total	number	必须	总记录数
├─ rows	object[]	必须	数据列表
├─ id	number	非必须	认证申请ID
├─ serverId	number	非必须	服务者ID
├─ realName	string	非必须	真实姓名
├─ phone	string	非必须	联系电话
├─ address	string	非必须	联系地址
├─ idCardFront	string	非必须	身份证正面图片
├─ qualificationCert	string	非必须	资格证书图片
├─ status	number	非必须	认证状态
├─ statusText	string	非必须	状态文本
├─ applyAt	string	非必须	申请时间
├─ auditAt	string	非必须	审核时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "total": 6,    "rows": [      {        "id": 5,        "serverId": 5,        "realName": "李小美",        "phone": "13723456789",        "address": "北京市通州区某某小区3-201",        "idCardFront": "/uploads/idcard/lixiaomei_front.jpg",        "qualificationCert": "/uploads/cert/lixiaomei_cert.jpg",        "status": 0,        "statusText": "待审核",        "applyAt": "2025-12-05T13:40:00",        "auditAt": null      }    ]  }}

10.4 管理端 - 认证详情查询
10.4.1 基本信息

请求路径：/admin/certifications/{id}


请求方式：GET


接口描述：该接口用于管理端查看单条认证申请的详细信息，包含服务者基本信息和上传的图片材料

10.4.2 请求参数
参数格式：路径参数
参数名	类型	是否必须	备注
id	number	必须	认证申请ID
请求参数样例：
text
/admin/certifications/5
10.4.3 响应数据
参数格式：application/json
参数说明：在列表字段基础上，增加服务者用户名等额外信息
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "id": 5,    "serverId": 5,    "username": "lixiaomei",    "realName": "李小美",    "phone": "13723456789",    "address": "北京市通州区某某小区3-201",    "idCardFront": "/uploads/idcard/lixiaomei_front.jpg",    "qualificationCert": "/uploads/cert/lixiaomei_cert.jpg",    "status": 0,    "statusText": "待审核",    "applyAt": "2025-12-05T13:40:00",    "auditAt": null,    "auditBy": null,    "auditByName": null  }}

10.5 管理端 - 审核认证申请
10.5.1 基本信息

请求路径：/admin/certifications/{id}/audit


请求方式：PUT


接口描述：该接口用于管理员审核服务者的认证申请，审核通过后自动更新服务者表中的认证状态

10.5.2 请求参数
参数格式：路径参数 + application/json
参数名	类型	是否必须	备注
id	number	必须	认证申请ID（路径参数）
status	number	必须	审核结果：1-通过，2-拒绝
auditRemark	string	否	审核备注（拒绝时建议填写原因）
请求参数样例：
text
PUT /admin/certifications/5/auditContent-Type: application/json{  "status": 1,  "auditRemark": "材料齐全，审核通过"}
10.5.3 响应数据
参数格式：application/json
响应数据样例：
json
{  "code": 1,  "msg": "审核成功，服务者已认证",  "data": null}

10.6 管理端 - 重新审核/修改认证状态（特殊场景）
10.6.1 基本信息

请求路径：/admin/certifications/{id}/status


请求方式：PATCH


接口描述：该接口用于管理员在特殊情况下修改已审核的认证状态（如误操作更正）

10.6.2 请求参数
参数格式：路径参数 + application/json
参数名	类型	是否必须	备注
id	number	必须	认证申请ID（路径参数）
status	number	必须	目标状态
auditRemark	string	否	修改备注
请求参数样例：
text
PATCH /admin/certifications/5/statusContent-Type: application/json{  "status": 2,  "auditRemark": "发现证件过期，改为拒绝"}
10.6.3 响应数据
参数格式：application/json
响应数据样例：
json
{  "code": 1,  "msg": "认证状态已更新",  "data": null}
