from flask import Flask, request, jsonify, Response, send_file
import geopandas as gpd
from osgeo import gdal
import os
from flask_cors import CORS
app = Flask(__name__)
CORS(app)  # 解决跨域问题
basedir = os.path.abspath(os.path.dirname(__file__))
gdal.UseExceptions()  # 启动gdal的异常抛出


# 处理异常, 给出异常响应
class ServiceException(Exception):
    def __init__(self, code, message):
        self.code = code
        self.message = message

    def getJsonResponse(self):
        return '{"code": %d, "message": "%s"}' % (self.code, self.message)


@app.errorhandler(ServiceException)
def exception(e):
    return Response(e.getJsonResponse(), status=e.code, mimetype='application/json')


@app.route('/v1.0/api/meta', methods=['GET'])  # 使用route()装饰器为URL绑定响应函数
def get_metadata():
    args = request.args  # 通过flask提供的request模块来提取参数
    name = args.get("name")

    # 业务逻辑
    file_path = os.path.join(basedir , 'static\\data' , name)  # 拼接路径
    try:
        dataset = gdal.Open(file_path, gdal.GA_ReadOnly)
    except RuntimeError:
        raise ServiceException(404, name + " unable to open")  # 抛出ServiceException异常
    meta = dataset.GetMetadata()

    return jsonify(meta)  # 通过flask提供的jsonify模块将结果转化为json格式返回


@app.route('/v1.0/api/buffer', methods=['POST'])
def calc_buffer():
    data = request.get_json()    # 读取post方法中的request body, data为字典对象
    dist = data["dist"]
    geom = gpd.GeoSeries.from_wkt([data["geom"]], crs='EPSG:4326')

    # 业务逻辑
    buffer = gpd.GeoDataFrame(geometry=geom.to_crs(crs='EPSG:32651').buffer(dist))
    buffer['length'] = buffer.length
    buffer['area'] = buffer.area
    res = buffer.to_crs(crs='EPSG:4326').to_json()

    return res, 200, {"Content-Type": "application/json"}    # 因为已经是json字符串，所以直接返回


if __name__ == '__main__':
    app.run(host="0.0.0.0", debug=1, use_reloader=False)
