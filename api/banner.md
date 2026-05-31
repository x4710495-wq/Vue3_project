13. 轮播图管理模块接口文档
13.1 用户端 - 获取轮播图列表
13.1.1 基本信息

请求路径：/banners


请求方式：GET


接口描述：该接口用于用户端获取首页展示的轮播图列表（仅返回状态为显示、按排序值升序排列）

13.1.2 请求参数
无
13.1.3 响应数据
参数格式：application/json
参数说明：
参数名	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object[]	非必须	轮播图列表
├─ id	number	非必须	轮播图ID
├─ imageUrl	string	非必须	图片路径
├─ sortOrder	number	非必须	排序值
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": [    {      "id": 1,      "imageUrl": "/uploads/banner/banner1.jpg",      "sortOrder": 1    },    {      "id": 2,      "imageUrl": "/uploads/banner/banner2.jpg",      "sortOrder": 2    },    {      "id": 3,      "imageUrl": "/uploads/banner/banner3.jpg",      "sortOrder": 3    }  ]}

13.2 管理端 - 轮播图分页查询
13.2.1 基本信息

请求路径：/admin/banners/page


请求方式：GET


接口描述：该接口用于管理端查看所有轮播图列表，支持按状态筛选，分页展示

13.2.2 请求参数
参数格式：queryString
参数说明：
参数名称	是否必须	示例	备注
status	否	1	状态（1-显示，0-隐藏）
page	是	1	页码，默认 1
pageSize	是	10	每页记录数，默认 10
请求数据样例：
text
/admin/banners/page?page=1&pageSize=10/admin/banners/page?status=1&page=1&pageSize=10
13.2.3 响应数据
参数格式：application/json
参数说明：
名称	类型	是否必须	备注
code	number	必须	响应码，1 成功，0 失败
msg	string	非必须	提示信息
data	object	必须	返回的数据
├─ total	number	必须	总记录数
├─ rows	object[]	必须	轮播图列表
├─ id	number	非必须	轮播图ID
├─ imageUrl	string	非必须	图片路径
├─ sortOrder	number	非必须	排序值
├─ status	number	非必须	状态（1-显示，0-隐藏）
├─ createdAt	string	非必须	创建时间
├─ updatedAt	string	非必须	更新时间
响应数据样例：
json
{  "code": 1,  "msg": "success",  "data": {    "total": 4,    "rows": [      {        "id": 1,        "imageUrl": "/uploads/banner/banner1.jpg",        "sortOrder": 1,        "status": 1,        "createdAt": "2025-12-01T09:00:00",        "updatedAt": "2025-12-01T09:00:00"      }    ]  }}

13.3 管理端 - 添加轮播图
13.3.1 基本信息

请求路径：/admin/banners


请求方式：POST


接口描述：该接口用于管理员上传并添加新的轮播图

13.3.2 请求参数
格式：application/json
参数说明：
参数名	类型	是否必须	备注
imageUrl	string	必须	轮播图图片路径
sortOrder	number	否	排序值，默认 0
status	number	否	状态，默认 1（显示）
请求参数样例：
json
{  "imageUrl": "/uploads/banner/banner4.jpg",  "sortOrder": 4,  "status": 1}
13.3.3 响应数据
参数格式：application/json
响应数据样例：
json
{  "code": 1,  "msg": "添加成功",  "data": null}

13.4 管理端 - 根据 ID 查询轮播图详情
13.4.1 基本信息

请求路径：/admin/banners/{id}


请求方式：GET


接口描述：该接口用于管理端查看单个轮播图的详细信息

13.4.2 请求参数
参数格式：路径参数
参数名	类型	是否必须	备注
id	number	必须	轮播图ID
13.4.3 响应数据
参数格式同 13.2.3 中单条数据结构。

13.5 管理端 - 修改轮播图信息
13.5.1 基本信息

请求路径：/admin/banners


请求方式：PUT


接口描述：该接口用于管理员修改轮播图的图片、排序或状态

13.5.2 请求参数
格式：application/json
参数说明：
参数名	类型	是否必须	备注
id	number	必须	轮播图ID
imageUrl	string	否	图片路径
sortOrder	number	否	排序值
status	number	否	状态
请求参数样例：
json
{  "id": 1,  "sortOrder": 2}
13.5.3 响应数据
json
{  "code": 1,  "msg": "修改成功",  "data": null}

13.6 管理端 - 切换轮播图显示状态
13.6.1 基本信息

请求路径：/admin/banners/{id}/status


请求方式：PATCH


接口描述：该接口用于管理员快速切换轮播图的显示/隐藏状态

13.6.2 请求参数
参数格式：路径参数 + application/json
参数名	类型	是否必须	备注
id	number	必须	轮播图ID（路径参数）
status	number	必须	状态（1-显示，0-隐藏）
请求参数样例：
text
PATCH /admin/banners/1/statusContent-Type: application/json{  "status": 0}
13.6.3 响应数据
json
{  "code": 1,  "msg": "状态已更新",  "data": null}

13.7 管理端 - 删除轮播图
13.7.1 基本信息

请求路径：/admin/banners/{id}


请求方式：DELETE


接口描述：该接口用于管理员删除轮播图（物理删除）

13.7.2 请求参数
参数格式：路径参数
参数名	类型	是否必须	备注
id	number	必须	轮播图ID
13.7.3 响应数据
json
{  "code": 1,  "msg": "删除成功",  "data": null}
