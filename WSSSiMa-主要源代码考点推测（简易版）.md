

# 主要源代码考点推测（简易版）

## Cesium部分

Cesium容器设置：

````javascript
var viewer = new Cesium.Viewer('CesiumContainer')
````

添加影像数据源：

````javascript
var provider = new Cesium.WebMapServiceImageryProvider(xxx);
````

添加地形数据源：

````javascript
var terrainProvider = new Cesium.CesiumTerrainProvider(XXXXXX);
viewer.terrainProvider = terrainProvider;
````

添加水面效果：

````javascript
requestWaterMask:true,
````

添加光照效果：

````javascript
requestVertexNormals: true,
````

添加夜间灯光影像数据：

````javascript
provider = new Cesium.IonImageryProvider(xxx)
````

添加ArcGIS数据：

````
provider = new Cesium.ArcGisMapServerImageryProvider(xxx)
````

将影像数据加载到地球上：

```javascript
viewer.imageryLayers.addImageryProvider(provider);
```

移除一个影像图层：

````javascript
viewer.ImageryLayers.remove(xxx);
````

图层显隐的属性：

````javascript
currentLayer.layer.show
````

异步加载json类文件基本原理：

````javascript
let promise = Cesium.GeoJsonDataSource.load('../../assets/chla.geojson'); // 异步加载geojson，同时给数据命名
promise.then(function (dataSource) {
    dataSource.name = '浙江近海叶绿素a';
    viewer.dataSources.add(dataSource);
})
````

不异步加载json类文件基本原理：

````javascript
let data = viewer.dataSources.add(Cesium.GeoJsonDataSource.load(xxxx));
````

按照名字获取矢量图层并移除：

````javascript
let layer = viewer.dataSources.getByName(xxxxx);
viewer.dataSources.remove(layer);
````

获取实体的值并符号化的几个主要参数：

````javascript
let entities = layer.entities.values;
for (let entity of entities) {
    entity.billboard.image = '../../assets/icons/${icon}_64.png';
    entity.billboard.color = new Cesium.Color.fromCssColorString(color);
    entity.billboard.scale = scale / 64;
}
````

尤其注意，Cesium获取颜色的方式是：

````javascript
Cesium.Color.fromCssColorString(color)
````

加载geotiff：

````javascript
let woodTower = viewer.entities.add(xxxx)
````

加载3D-Tiles：

````javascript
let tileset = viewer.scene.primitives.add(
  new Cesium.Cesium3DTileset({
    url: "../../assets/Tileset/tileset.json",
  })
);
````

3D-Tiles符号化：

````javascript
tileset.style = new Cesium.Cesium3DTileStyle({
  color: {
    conditions: [
      ["${Height} < 8", "color('#13293D')"],
      ["${Height} < 60", "color('#1B98E0')"],
      ["${Height} < 120", "color('#7BB2E5')"],
      ["true", "color('#E8F1F2', 0.5)"]
    ],
  },
});
````

相机的三个参数：

````javascript
viewer.camera.heading,
viewer.camera.pitch,
viewer.camera.roll
````

相机飞行：

````javascript
viewer.camera.flyTo(xxxx)
viewer.flyTo(xxxx);
````

注册鼠标事件句柄：

````javascript
let handler = new Cesium.ScreenSpaceEventHandler(viewer.canvas);
````

鼠标事件（以鼠标移动事件为例）：

````javascript
let eventType = Cesium.ScreenSpaceEventType.MOUSE_MOVE;
````

注册鼠标事件

````javascript
// 注册事件
handler.setInputAction(function (event) {
  picked = viewer.scene.pick(event.endPosition);//获取鼠标落点位置
  //xxxxxx
}, eventType);
````

## Geopandas部分

点：

````python
shapely.geometry.Point(x, y)
````

多点：

````python
shapely.geometry.MultiPoint([(x1, y1), (x2, y2), ...])
````

线：

````python
shapely.geometry.LineString([(x1, y1), (x2, y2), ...])
````

多线：

````python
shapely.geometry.MultiLineString([LineString1, LineString2])
````

多边形：

````python
shapely.geometry.Polygon([(x1, y1), (x2, y2),...])
````

多多边形：

````python
shapely.geometry.MultiPolygon([Polygon1, Polygon2])
````

线环：

````python
shapely.geometry.LinearRing([(x1, y1), (x2, y2),...])
````

组装geometry：

````python
# 初始化几何数据的GeoSeries
w4GS = gpd.GeoSeries([geometry.Point(120.079629405208,30.3022725719918),
                      geometry.Point(120.079629385719,30.3022484563826),
                      geometry.Point(120.079616176809,30.3022484644192),
                      geometry.Point(120.079616169137,30.3022389693603)])
# 初始化普通数据，这一步也有很多方法，可以参考pandas.Dataframe的初始化方法
w4data = {'temp':[23.1, 22.5, 23.8, 21.1], 'hum':[69, 72, 66, 70]}
# “组装”成GeoDataFrame
w4geodf = gpd.GeoDataFrame(data=w4data, geometry=w4GS)
# 因此需要使用set_geometry(col, drop, inplace, crs])来指定矢量列：
wgeodf.set_geometry('shape', inplace=True)
wgeodf.geom_type
````

使用loc筛选数据：

````python
# 使用loc筛选数据 ，方括号前是行的筛选条件，方括号后是列的筛选条件
world.loc[[1,3],['pop_est','name']]
# 使用冒号表示选择从某行/列到某行/列之间的全部
world.loc[1:3,'pop_est':'name']
````

按数据条件筛选和排列：

````python
world.loc[(world['pop_est']>100000000) & (world['gdp_md_est']>3000000), 
          ['name','pop_est','gdp_md_est']].sort_values(by='pop_est',ascending=False)
````

使用经纬度筛选数据：

````python
part_world = world.cx[80:110, 0:30]
````

使用ax实现多图层叠加：

````python
# 绘制第一图层：世界地图
ax = world.plot(alpha=0.05)
# 绘制第二图层：.cx所选择的地区
ax = part_world.plot(ax=ax, alpha=0.6)
# 绘制第三图层：.cx条件示意图
ax = gpd.GeoSeries([geometry.box(minx=80, miny=0, maxx=110, maxy=30).boundary]).plot(ax=ax, color='red')
````

文件的读取：

````python
gpd.read_file(filename)
````

CSS文件转geometry需要对矢量列赋值并指定投影：

````python
csvdf= gpd.read_file(r'./data/sample_point.csv',encoding='utf-8')    # 读取数据。r是为了避免路径转义符错误（\\）
csvgdf = gpd.GeoDataFrame(csvdf, geometry=gpd.points_from_xy(csvdf.lng, csvdf.lat))    # 构造几何列
csvgdf.crs = pyproj.CRS.from_user_input('EPSG:4326')    # 指定投影
````

绘制bbox边框：

````python
gpd.GeoSeries([geometry.box(minx=118.333,miny=29.195,maxx=120.927,maxy=30.556).boundary]).plot(color='red')
````

根据不同的文件类型输出文件：

````python
csvdf.to_file('output/csv2shp.shp', driver='ESRI Shapefile', encoding='utf-8')
csvdf.to_file('output/csv2json.geojson', driver='GeoJSON', encoding='utf-8')
````

绘制图例：

````python
plt.rcParams["font.family"] = "SimHei"    # matplotlib支持的中文字体，不设置会乱码
ax.legend(title='图例',loc='lower left', ncol=1)
````

四角边界：

```python
wcb.bounds
```

面积：

````python
wcb.to_crs(crs='EPSG:32651').area
````

边长（周长）：

````python
wcb.to_crs(crs='EPSG:32651').length
````

几何类型：

````python
wcb.geom_type
````

外边界（仅多边形）：

````python
wcb.exterior
````

内边界（仅有孔多边形）：

````python
wcb.interiors
````

低维边界：

````python
wcb.boundary
````

几何中心：

````python
wcb.to_crs(crs='EPSG:32651').centroid
````

简单替代点：

````python
wcb.to_crs(crs='EPSG:32651').representative_point().x #x坐标
wcb.to_crs(crs='EPSG:32651').representative_point().y #y坐标
````

凸包多边形：

````python
wcb.convex_hull
````

外包多边形：

````python
wcb.envelope
````

缓冲区：

````python
wcb.buffer(distance) #distance<0向内缓冲
````

简化几何对象：

````
wcb.simplify(0.0005)
````

所有对象全部合并：

````python
wcb.unary_union
````

将对象部分融合，参数按照一定方式进行处理：

````python
world_diss = world.loc[:,['pop_est','continent','gdp_md_est','geometry']]
world_diss = world_diss.dissolve(by='continent',aggfunc={'pop_est':'sum','gdp_md_est':'sum'}) #处理方式：加
````

将对象拆分：

````python
world_diss.explode(ignore_index=False, index_parts=True).plot()
````

包含：

````python
# gs_b全都在gs_a里面
gs_a.contains(gs_b)
````

属于：

````python
# gs_a全都在gs_b里面
gs_a.within(gs_b)
````

相交：

````python
# gs_a和gs_b有交集，哪怕是一个点，一条边也算
gs_a.intersects(gs_b)
````

不相交：

````python
# gs_a和gs_b没有交集，哪怕一个点，一条边都不能碰到
gs_a.disjoint(gs_b)
````

交叉：

````python
# 仅不同维度和线线之间
gs_a.crosses(gs_b)
````

重叠：

````python
# gs_a和gs_b内部有重叠，但不是全部重叠。点碰到，边碰到都不算，必须是里面。而且，两者相互之间都没有全部重叠。
gs_a.overlaps(gs_b)
````

接触：

````python
# gs_a和gs_b仅仅是点或者边接触，但是里面没有相交
gs_a.touches(gs_b)
````

相等：

````python
# gs_a和gs_b形状，大小，位置都相同
gs_a.geom_equals(gs_b)
````

align属性：

````python
# true按照索引对应，false按照行对应
gs_a.intersects(gs_b, align=True)
gs_a.intersects(gs_b, align=False)
````

并集：

````python
# 虽然说取了并集，但每个元素会被拆分。按照求并集两个图形所有的边把图形拆分成一小块一小块。注意跟unary_union的区别
gpd.overlay(df1,df2,how='union')
````

交集：

````python
# 取交集。每个元素会按照图形的边进行拆分。
gpd.overlay(df1,df2,how='intersection')
````

差集：

````python
# 需要注意，这里是df1-df2。如果换一下参数顺序就是df2-df1
gpd.overlay(df1,df2,how='difference')
# 当然，也可以用更清楚的
df1.overlay(df2,how='difference')
````

交集取反：

````python
# 结果还是要被拆分，注意一下
gpd.overlay(df1,df2,how='symmetric_difference')
````

标识：

````python
# 对于多线条数据和多多边形数据，设置具体和哪一部分相交，把原数据分类
df_road.overlay(df_area, how='identity')
````

裁剪：

````python
# 用参数裁剪原图层
df_road.clip(df_area)
# 需要注意clip方法和overlay方法的不同：后者是独立计算每一个结合对象的。
# 因此在df2有部分重叠的情况下，交集方法可能会导致df1中的几何对象被重复提取，以下是一个具体例子：
````

空间数据连接：

````python
# pop是待连接表格，zhejiang是原表格。left_on和right_on表示有相同数据的参照列，将两个连起来
zhejiang_pop = zhejiang.merge(pop,left_on='市',right_on='地级市')
````

以左表数据为基准：

````python
left_merge = zhejiang_a.merge(pop_b,how='left')
````

以右表数据为基准：

````python
right_merge = zhejiang_a.merge(pop_b,how='right')
````

以两表数据的并集为基准：

````python
outer_merge = zhejiang_a.merge(pop_b,how='outer')
````

以两表数据的交集为基准：

````python
inner_merge = zhejiang_a.merge(pop_b,how='inner')
````

使用索引连接：

````python
# 如果两个Dataframe的index可以作为连接的基准，那么可以直接使用join()方法
zhejiang.join(pop)
````

使用预设的拓扑关系连接矢量数据：

````python
# predicate参数设置拓扑关系
sjoin_hz = hz.sjoin(df=express,predicate='intersects')
````

数据分组求和：

````python
# 关联的结果是若干行一对一的数据, 我们想要他变成一对多的——使用group by实现
groupsjoin_hz = sjoin_hz.groupby('NAME').agg({'geometry':'first','id': 'count'}).rename(columns={'id': 'exp_count'})
````

（下面我想帮你们复习一下遥感数字图像处理【狗头】你们要Python还是要C++呢）

`dataset = (GDALDataset*)GDALOpen('data/hangzhouTM_2010_sample.tif', GA_ReadOnly);`：

````python
dataset = gdal.Open('data/hangzhouTM_2010_sample.tif',gdal.GA_ReadOnly)
````

`dataset->GetMetadata();`：

````python
dataset.GetMetadata()
````

`dataset->GetRasterCount();`：

````python
dataset.RasterCount
````

`dataset->GetRasterXSize();`：

````python
dataset.RasterXSize
````

`dataset->GetRasterYSize();`：

````python
dataset.RasterYSize
````

`dataset->GetProjectionRef();`：

````python
dataset.GetProjection()
````

`dataset->GetGeoTransform(double*);`：

````python
dataset.GetGeoTransform()
````

`dataset->GetRasterBand(1);`：

````python
band_1 = dataset.GetRasterBand(1)
````

`band_1->GetStatics(1,1);`：

````python
band_1.GetStatistics(1, 1)
````

`band_1->GetMinimum();`：

````python
band_1.GetMinimum()
````

`band_1->GetMaximum();`：

````python
band_1.GetMaximum()
````

`band_1->GetNoDataValue();`：

````python
band_1.GetNoDataValue()
````

`band_1->RasterIO(GF_Read, 100, 100, 5, 5, data, 10, 10, GDT_Byte, 0, 0);`：

````python
data = band_1.ReadAsArray(100,100,5,5,10,10)
````

`GDALDriver* driver=GetGDALDriverManager()->GetDriverByName("GTIFF");`：

````python
driver = gdal.GetDriverByName( 'GTiff' )
````

`GDALDataset* dst_ds=driver->Create(dst_filename, 256, 256, 1, GDT_Byte, NULL);`：

````python
dst_ds = driver.Create(dst_filename, 256, 256, 1, gdal.GDT_Byte)
````

`dst_ds->SetProjection(dataset->GetProjection());`：

```python
dst_ds.SetProjection(dataset.GetProjection());
```

`dst_ds->SetGeoTransform(dataset->GetGeoTransform());`：

````python
dst_ds.SetGeoTransform(dataset.GetGeoTransform())
````

`dst_ds->GetRasterBand(1)->RasterIO(GF_Write, 0, 0, 256, 256, sample, 256, 256, GDT_Byte, 0, 0);`：

````python
dst_ds.GetRasterBand(1).WriteArray(sample)
````

裁剪：

````python
ds = gdal.Warp('data/result/clip.tif',
               dataset,
               cutlineDSName = shp_dir, # 裁剪用的shapfile路径
               outputBounds =  bbox, # 限定栅格裁剪后的范围,否则只会简单地把shapfile外的数据设为nodata,文件尺寸不会减少
               format = 'GTiff',
               dstNodata = -9999)              # select the no data value you like
````

