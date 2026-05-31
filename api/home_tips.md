14. 居家贴士管理模块接口文档
14.1 用户端 - 获取居家贴士列表（首页/列表页）
14.1.1 基本信息

请求路径：/home-tips


请求方式：GET


接口描述：该接口用于用户端获取已发布的居家贴士列表，支持分页，按发布时间倒序排列

14.1.2 请求参数
参数格式：queryString
参数名称	是否必须	示例	备注
page	是	1	页码，默认 1
pageSize	是	10	每页记录数，默认 10
请求数据样例：
text
/home-tips?page=1&pageSize=10
14.1.3 响应数据
参数格式：application/json
参数说明：
名称	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	必须	返回的数据
├─ total	number	必须	总记录数
├─ rows	object[]	必须	贴士列表
├─ id	number	非必须	贴士ID
├─ title	string	非必须	标题
├─ coverImage	string	非必须	封面图片
├─ summary	string	非必须	摘要（可截取正文前若干字）
├─ viewCount	number	非必须	浏览次数
├─ publishedAt	string	非必须	发布时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "total": 7,    "rows": [      {        "id": 1,        "title": "地板清洁保养",        "coverImage": "/uploads/tips/floor_clean.jpg",        "summary": "1.根据材质选择清洁剂 2.定期打蜡保养...",        "viewCount": 8,        "publishedAt": "2025-12-25T14:00:00"      },      {        "id": 2,        "title": "家居收纳整理方法",        "coverImage": "/uploads/tips/storage.jpg",        "summary": "利用收纳盒、标签分类，垂直空间利用。",        "viewCount": 4,        "publishedAt": "2025-12-24T09:30:00"      }    ]  }}

14.2 用户端 - 查看居家贴士详情
14.2.1 基本信息

请求路径：/home-tips/{id}


请求方式：GET


接口描述：该接口用于用户查看某篇居家贴士的详细内容，并自动增加浏览次数

14.2.2 请求参数
参数格式：路径参数
参数名	类型	是否必须	备注
id	number	必须	贴士ID
请求参数样例：
text
/home-tips/1
14.2.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	非必须	返回的数据
├─ id	number	非必须	贴士ID
├─ title	string	非必须	标题
├─ coverImage	string	非必须	封面图片
├─ content	string	非必须	正文内容（HTML 或纯文本）
├─ viewCount	number	非必须	浏览次数（含本次）
├─ publishedAt	string	非必须	发布时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "id": 1,    "title": "地板清洁保养",    "coverImage": "/uploads/tips/floor_clean.jpg",    "content": "1.根据材质选择清洁剂\n2.定期打蜡保养\n3.避免使用过多水分",    "viewCount": 9,    "publishedAt": "2025-12-25T14:00:00"  }}

14.3 管理端 - 居家贴士分页查询
14.3.1 基本信息

请求路径：/admin/home-tips/page


请求方式：GET


接口描述：该接口用于管理端查看所有居家贴士列表，支持按标题、状态筛选

14.3.2 请求参数
参数格式：queryString
参数说明：
参数名称	是否必须	示例	备注
title	否	地板	标题（模糊匹配）
status	否	1	状态（1-已发布，0-草稿/隐藏）
page	是	1	页码
pageSize	是	10	每页记录数
请求数据样例：
text
/admin/home-tips/page?page=1&pageSize=10/admin/home-tips/page?status=1&title=清洁&page=1&pageSize=10
14.3.3 响应数据
参数格式：application/json
参数说明：在用户端字段基础上增加状态、创建时间、更新时间等管理字段。
名称	类型	是否必须	备注
code	number	必须	响应码
msg	string	非必须	提示信息
data	object	必须	返回的数据
├─ total	number	必须	总记录数
├─ rows	object[]	必须	贴士列表
├─ id	number	非必须	贴士ID
├─ title	string	非必须	标题
├─ coverImage	string	非必须	封面图片
├─ viewCount	number	非必须	浏览次数
├─ status	number	非必须	状态
├─ publishedAt	string	非必须	发布时间
├─ createdAt	string	非必须	创建时间
├─ updatedAt	string	非必须	更新时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "total": 8,    "rows": [      {        "id": 1,        "title": "地板清洁保养",        "coverImage": "/uploads/tips/floor_clean.jpg",        "viewCount": 8,        "status": 1,        "publishedAt": "2025-12-25T14:00:00",        "createdAt": "2025-12-20T10:00:00",        "updatedAt": "2025-12-25T14:00:00"      }    ]  }}

14.4 管理端 - 添加居家贴士
14.4.1 基本信息

请求路径：/admin/home-tips


请求方式：POST


接口描述：该接口用于管理员发布新的居家贴士

14.4.2 请求参数
格式：application/json
参数说明：
参数名	类型	是否必须	备注
title	string	必须	标题
coverImage	string	否	封面图片路径
content	string	必须	正文内容
status	number	否	状态（1-发布，0-草稿），默认 1
publishedAt	string	否	发布时间（不填则默认为当前时间）
请求参数样例：
json
{  "title": "窗帘清洗指南",  "coverImage": "/uploads/tips/curtain.jpg",  "content": "不同材质窗帘清洗方式不同，部分需干洗。",  "status": 1}
14.4.3 响应数据
json
{  "code": 1,  "msg": "添加成功",  "data": null}

14.5 管理端 - 根据 ID 查询居家贴士详情（编辑用）
14.5.1 基本信息

请求路径：/admin/home-tips/{id}


请求方式：GET


接口描述：该接口用于管理员查看单篇贴士的完整信息，用于编辑回显

14.5.2 请求参数
参数格式：路径参数
参数名	类型	是否必须	备注
id	number	必须	贴士ID
14.5.3 响应数据
参数格式同管理端列表的字段，包含正文内容。

14.6 管理端 - 修改居家贴士
14.6.1 基本信息

请求路径：/admin/home-tips


请求方式：PUT


接口描述：该接口用于管理员修改居家贴士内容

14.6.2 请求参数
格式：application/json
参数名	类型	是否必须	备注
id	number	必须	贴士ID
title	string	否	标题
coverImage	string	否	封面图片
content	string	否	正文内容
status	number	否	状态
publishedAt	string	否	发布时间
请求参数样例：
json
{  "id": 1,  "title": "地板深度清洁与保养"}
14.6.3 响应数据
json
{  "code": 1,  "msg": "修改成功",  "data": null}

14.7 管理端 - 切换发布状态
14.7.1 基本信息

请求路径：/admin/home-tips/{id}/status


请求方式：PATCH


接口描述：该接口用于管理员快速发布/取消发布贴士

14.7.2 请求参数
参数格式：路径参数 + application/json
参数名	类型	是否必须	备注
id	number	必须	贴士ID（路径参数）
status	number	必须	状态（1-发布，0-隐藏/草稿）
请求参数样例：
text
PATCH /admin/home-tips/8/statusContent-Type: application/json{  "status": 1}
14.7.3 响应数据
json
{  "code": 1,  "msg": "状态已更新",  "data": null}

14.8 管理端 - 删除居家贴士
14.8.1 基本信息

请求路径：/admin/home-tips/{id}


请求方式：DELETE


接口描述：该接口用于管理员删除居家贴士

14.8.2 请求参数
参数格式：路径参数
参数名	类型	是否必须	备注
id	number	必须	贴士ID
14.8.3 响应数据
json
{  "code": 1,  "msg": "删除成功",  "data": null}
