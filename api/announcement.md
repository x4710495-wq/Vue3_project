15. 公告管理模块接口文档
15.1 用户端 - 获取公告列表（首页/顶部展示）
15.1.1 基本信息

请求路径：/announcements


请求方式：GET


接口描述：该接口用于用户端获取当前有效的公告列表（仅返回状态为已发布且发布时间不晚于当前时间的公告），通常用于首页顶部滚动展示

15.1.2 请求参数
参数名称	是否必须	示例	备注
limit	否	5	返回的公告数量限制，默认返回全部有效公告
请求数据样例：
text
/announcements?limit=3
15.1.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object[]	非必须	公告列表
├─ id	number	非必须	公告ID
├─ title	string	非必须	公告标题
├─ content	string	非必须	公告内容（可截取摘要）
├─ publishedAt	string	非必须	发布时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": [    {      "id": 2,      "title": "春节期间服务安排",      "content": "春节期间（12月25日-12月27日）服务正常进行，部分服务者可能休息，请提前预约。",      "publishedAt": "2025-12-22T10:00:00"    },    {      "id": 1,      "title": "平台服务升级通知",      "content": "为了提供更好的服务体验，平台将于2025年12月25日进行系统升级...",      "publishedAt": "2025-12-20T09:00:00"    }  ]}

15.2 用户端 - 查看公告详情
15.2.1 基本信息

请求路径：/announcements/{id}


请求方式：GET


接口描述：该接口用于用户查看某条公告的完整内容

15.2.2 请求参数
参数格式：路径参数
参数名	类型	是否必须	备注
id	number	必须	公告ID
请求参数样例：
text
/announcements/1
15.2.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	非必须	公告详情
├─ id	number	非必须	公告ID
├─ title	string	非必须	标题
├─ content	string	非必须	正文内容
├─ publishedAt	string	非必须	发布时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "id": 1,    "title": "平台服务升级通知",    "content": "为了提供更好的服务体验，平台将于2025年12月25日进行系统升级，升级期间可能影响部分功能使用，敬请谅解。",    "publishedAt": "2025-12-20T09:00:00"  }}

15.3 管理端 - 公告分页查询
15.3.1 基本信息

请求路径：/admin/announcements/page


请求方式：GET


接口描述：该接口用于管理端查看所有公告列表，支持按标题、状态筛选

15.3.2 请求参数
参数格式：queryString
参数说明：
参数名称	是否必须	示例	备注
title	否	服务	标题（模糊匹配）
status	否	1	状态（1-已发布，0-隐藏/草稿）
page	是	1	页码
pageSize	是	10	每页记录数
请求数据样例：
text
/admin/announcements/page?page=1&pageSize=10/admin/announcements/page?status=1&title=春节&page=1&pageSize=10
15.3.3 响应数据
参数格式：application/json
参数说明：
名称	类型	是否必须	备注
code	number	必须	响应码
msg	string	非必须	提示信息
data	object	必须	返回的数据
├─ total	number	必须	总记录数
├─ rows	object[]	必须	公告列表
├─ id	number	非必须	公告ID
├─ title	string	非必须	标题
├─ content	string	非必须	内容（可截断显示）
├─ status	number	非必须	状态
├─ publishedAt	string	非必须	发布时间
├─ createdAt	string	非必须	创建时间
├─ updatedAt	string	非必须	更新时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "total": 5,    "rows": [      {        "id": 1,        "title": "平台服务升级通知",        "content": "为了提供更好的服务体验，平台将于2025年12月25日进行系统升级...",        "status": 1,        "publishedAt": "2025-12-20T09:00:00",        "createdAt": "2025-12-19T14:00:00",        "updatedAt": "2025-12-20T09:00:00"      }    ]  }}

15.4 管理端 - 添加公告
15.4.1 基本信息

请求路径：/admin/announcements


请求方式：POST


接口描述：该接口用于管理员发布新的公告

15.4.2 请求参数
格式：application/json
参数说明：
参数名	类型	是否必须	备注
title	string	必须	公告标题
content	string	必须	公告内容
status	number	否	状态（1-发布，0-隐藏），默认 1
publishedAt	string	否	发布时间（不填则默认为当前时间）
请求参数样例：
json
{  "title": "元旦优惠活动预告",  "content": "元旦期间充值满100送10元，满500送60元，敬请期待。",  "status": 1}
15.4.3 响应数据
json
{  "code": 1,  "msg": "添加成功",  "data": null}

15.5 管理端 - 根据 ID 查询公告详情（编辑回显）
15.5.1 基本信息

请求路径：/admin/announcements/{id}


请求方式：GET


接口描述：该接口用于管理员查看单条公告完整信息，用于编辑回显

15.5.2 请求参数
参数格式：路径参数
参数名	类型	是否必须	备注
id	number	必须	公告ID
15.5.3 响应数据
参数格式同管理端列表字段，包含完整内容。

15.6 管理端 - 修改公告
15.6.1 基本信息

请求路径：/admin/announcements


请求方式：PUT


接口描述：该接口用于管理员修改公告内容

15.6.2 请求参数
格式：application/json
参数名	类型	是否必须	备注
id	number	必须	公告ID
title	string	否	标题
content	string	否	内容
status	number	否	状态
publishedAt	string	否	发布时间
请求参数样例：
json
{  "id": 5,  "title": "元旦优惠活动预告",  "content": "元旦期间充值满100送15元，满500送80元！",  "status": 1}
15.6.3 响应数据
json
{  "code": 1,  "msg": "修改成功",  "data": null}

15.7 管理端 - 切换发布状态
15.7.1 基本信息

请求路径：/admin/announcements/{id}/status


请求方式：PATCH


接口描述：该接口用于管理员快速发布或隐藏公告

15.7.2 请求参数
参数格式：路径参数 + application/json
参数名	类型	是否必须	备注
id	number	必须	公告ID（路径参数）
status	number	必须	状态（1-发布，0-隐藏）
请求参数样例：
text
PATCH /admin/announcements/5/statusContent-Type: application/json{  "status": 1}
15.7.3 响应数据
json
{  "code": 1,  "msg": "状态已更新",  "data": null}

15.8 管理端 - 删除公告
15.8.1 基本信息

请求路径：/admin/announcements/{id}


请求方式：DELETE


接口描述：该接口用于管理员删除公告

15.8.2 请求参数
参数格式：路径参数
参数名	类型	是否必须	备注
id	number	必须	公告ID
15.8.3 响应数据
json
{  "code": 1,  "msg": "删除成功",  "data": null}
