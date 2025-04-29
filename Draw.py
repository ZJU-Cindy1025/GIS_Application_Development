import numpy as np  # 数组相关的库
import matplotlib.pyplot as plt  # 绘图库
import time
import sqlite3
from tqdm import tqdm
# 设置字体
plt.rcParams['font.sans-serif'] = ['SimHei']  # 指定默认字体
plt.rcParams['axes.unicode_minus'] = False  # 解决保存图像是负号'-'显示为方块的问题

def get_normal_list(mu=0.0, sigma=0.7, sampleNo=2000, seed=0):
    '''
    :param mu: 对称轴
    :param sigma: 方差
    :param sampleNo: 样点个数
    :return:
    '''
    if seed:
        np.random.seed(seed)
    else:
        np.random.seed(round(time.time() * 100000) % 10000)
    if sigma < 0:
        sigma = 0
    s = np.random.normal(mu, sigma, sampleNo)
    return s


# 总共的人数统计
sum_of_human = 2000
# 潜伏期 表示患者感染上病毒后多少天才患病
incubation_period = 10
# 诊疗意愿，患者发病后多少天去医院
treat_willingness = 3
# 总的患者数等于潜伏期人数加上发病人数
isolation_all_day = incubation_period+treat_willingness
# 可容纳的隔离数
isolation_pos = 400
# 感染范围
infection_area = 0.03
# 运动范围参数 0-1
move_area_param = 0.3
# 初始感染者
first_infected_cnt = 20
# 总天数
total_day = 100
# 记录每一天的数据
plt_xSet = []
plt_ySet = []   
plt_x_infectionSet = []
plt_y_infectionSet = []
plt_x_sickSet = []
plt_y_sickSet = []
plt_x_isolationSet = []
plt_y_isolationSet = []


plt.ion()

x1 = get_normal_list(seed=1, sampleNo=int(sum_of_human / 2))
x2 = get_normal_list(seed=2, sampleNo=int(sum_of_human / 2))
x = get_normal_list(seed=3, sampleNo=sum_of_human)
y1 = get_normal_list(seed=5, sampleNo=int(sum_of_human / 2))
y2 = get_normal_list(seed=6, sampleNo=int(sum_of_human / 2))

np.random.seed(10)
first_infected_cnt_index = np.random.randint(
    0, sum_of_human, size=first_infected_cnt)
infected_index_set = set(first_infected_cnt_index)
infected_index_history = []
infected_index_history.append(infected_index_set)

# 初始化相关变量
isolation_set = set()
plt_x_isolation = np.array([])
plt_y_isolation = np.array([])
plt_x_sick = np.array([])
plt_y_sick = np.array([])

move_mu = 0
move_sigma = 0.01*move_area_param
for day in tqdm(range(total_day)):
    plt.cla()
    plt.grid(False)
    # 人员运动
    move_x1 = get_normal_list(
        mu=move_mu, sigma=move_sigma, sampleNo=int(sum_of_human / 2))
    move_x2 = get_normal_list(
        mu=-move_mu, sigma=move_sigma, sampleNo=int(sum_of_human / 2))
    move_y1 = get_normal_list(
        mu=move_mu, sigma=move_sigma, sampleNo=int(sum_of_human / 2))
    move_y2 = get_normal_list(
        mu=-move_mu, sigma=move_sigma, sampleNo=int(sum_of_human / 2))
    x1 = x1 + move_x1
    x2 = x2 + move_x2
    y1 = y1 + move_y1
    y2 = y2 + move_y2

    plt_x = np.concatenate((x1, x2), axis=0)
    plt_y = np.concatenate((y1, y2), axis=0)

    set_infected_index_today = set()
    for infected_index in infected_index_set:
        infected_point = (plt_x[infected_index], plt_y[infected_index])
        infected_array_index_today = np.where(
            (plt_x > infected_point[0] - infection_area) & (plt_x <
                                                            infected_point[0] + infection_area)
            & (plt_y > infected_point[1] - infection_area) & (plt_y < infected_point[1] + infection_area))
        infected_array_index_today = infected_array_index_today[0]
        set_infected_index_today = set_infected_index_today | set(
            infected_array_index_today)

    # 记录当天之后感染的所有人 set 和历史感染set的统计集合list
    infected_index_set = infected_index_set | set_infected_index_today
    infected_index_history.append(infected_index_set)

    # 已经在潜伏期的人数
    plt_x_infection = plt_x[list(infected_index_set)]
    plt_y_infection = plt_y[list(infected_index_set)]
    # 已出现病症的人数
    if day >= incubation_period:
        plt_x_sick = plt_x[list(infected_index_history[day-incubation_period])]
        plt_y_sick = plt_y[list(
            infected_index_history[day - incubation_period])]
    # 隔离人数
    if day >= isolation_all_day:

        if len(isolation_set) < isolation_pos:
            # print(len(isolation_set))
            isolation_set = isolation_set | infected_index_history[day -
                                                                   isolation_all_day]
        infected_index_set = infected_index_set-isolation_set
        plt_x_isolation = plt_x[list(isolation_set)]
        plt_y_isolation = plt_y[list(isolation_set)]

    # 将当日数据加入集合
    plt_xSet.append(plt_x)
    plt_ySet.append(plt_y)
    plt_x_infectionSet.append(plt_x_infection)
    plt_y_infectionSet.append(plt_y_infection)
    plt_x_sickSet.append(plt_x_sick)
    plt_y_sickSet.append(plt_y_sick)
    plt_x_isolationSet.append(plt_x_isolation)
    plt_y_isolationSet.append(plt_y_isolation)
    # 设置坐标轴范围 关闭坐标轴显示
    plt.xlim((-2, 2))
    plt.ylim((-2, 2))
    plt.axis('off')
    # 正常人
    plt.scatter(plt_x, plt_y, alpha=0.7, marker='.', label='正常人')

    # 潜伏期人
    plt.scatter(plt_x_infection, plt_y_infection, c='yellow',
                alpha=0.7, marker='.', label='潜伏期患者')
    # 患病人
    if day >= incubation_period:
        plt.scatter(plt_x_sick, plt_y_sick, c='red',
                    alpha=0.8, marker='.', label='有症状患者')
    # 隔离人
    if day >= isolation_all_day:
        plt.scatter(plt_x_isolation, plt_y_isolation, c='white', marker='.')

    plt.legend(loc='upper right')
    plt.pause(0.001)
    
# 将数据存入数据库作为示例数据
view={
    "name":"Ningbo",
    "Lat":29.87,
    "Lon":121.55,
    "Alt":17.15,
    "Heading":360.00,
    "Pitch":-90.00,
    "Roll":0.00
}
condition={
    "sum_of_human":sum_of_human,
    "incubation_period":incubation_period,
    "treat_willingness":treat_willingness,
    "isolation_pos":isolation_pos,
    "infection_area":infection_area,
    "move_area_param":move_area_param,
    "first_infected_cnt":first_infected_cnt,
    "total_day":total_day,
    "plt_xSet":plt_xSet,
    "plt_ySet":plt_ySet,
    "plt_x_infectionSet":plt_x_infectionSet,
    "plt_y_infectionSet":plt_y_infectionSet,
    "plt_x_sickSet":plt_x_sickSet,
    "plt_y_sickSet":plt_y_sickSet,
    "plt_x_isolationSet":plt_x_isolationSet,
    "plt_y_isolationSet":plt_y_isolationSet,
}
db = sqlite3.connect(r'public\data\ESPS.db')
cursor = db.cursor()
with open('init.SQL','r') as f:
    cursor.executescript(f.read())
sql = 0
sql = "INSERT INTO Condition_TABLE(condition_name,lat,lon,alt,Roll,Pitch,Heading,sum_of_human,incubation_period,treat_willingness, isolation_pos,infection_area,move_area_param,first_infected_cnt,total_day) VALUES ('%s',%f,%f,%f,%f,%f,%f,%d,%d,%d,%d,%f,%f,%d,%d)"%(view["name"], view["Lat"], view["Lon"], view["Alt"], view["Roll"], view["Pitch"], view["Heading"],condition["sum_of_human"], condition["incubation_period"], condition["treat_willingness"], condition["isolation_pos"], condition["infection_area"], condition["move_area_param"], condition["first_infected_cnt"], condition["total_day"])
cursor.execute(sql)
for i in range(int(condition["total_day"])-1):
    for j in range(len(condition["plt_xSet"][i])):
        sql = "INSERT INTO Normal(condition_name,now_day,x,y) VALUES ('%s',%d,%d,%d)"%(view["name"], i, condition["plt_xSet"][i][j], condition["plt_ySet"][i][j])
        cursor.execute(sql)
    for j in range(len(condition["plt_x_infectionSet"][i])):
        sql = "INSERT INTO infection(condition_name,now_day,x,y) VALUES ('%s',%d,%d,%d)"%(view["name"], i, condition["plt_x_infectionSet"][i][j], condition["plt_y_infectionSet"][i][j])
        cursor.execute(sql)
    if i >= int(condition["incubation_period"]):
        for j in range(len(condition["plt_x_sickSet"][i])):
            sql = "INSERT INTO sick(condition_name,now_day,x,y) VALUES ('%s',%d,%d,%d)"%(view["name"], i, condition["plt_x_sickSet"][i][j], condition["plt_y_sickSet"][i][j])
            cursor.execute(sql)
    if i >= int(condition["incubation_period"]) + int(condition["treat_willingness"]):
        for j in range(len(condition["plt_x_isolationSet"][i])):
            sql = "INSERT INTO isolation_table(condition_name,now_day,x,y) VALUES ('%s',%d,%d,%d)"%(view["name"], i, condition["plt_x_isolationSet"][i][j], condition["plt_y_isolationSet"][i][j])
            cursor.execute(sql)
results = cursor.fetchall()
db.commit()
cursor.close()
db.close()