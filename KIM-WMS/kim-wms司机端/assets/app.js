(() => {
    const {
        createApp,
        computed,
        onMounted,
        reactive,
        ref,
    } = Vue;
    const { message } = antd;

    const pageDefinitions = {
        home: {
            nav: "首页",
            group: "工作台",
            title: "AN 单任务",
            description: "查看当前账号的 AN 单任务，支持编辑、完成与删除操作。",
        },
        dashboard: {
            nav: "数据大屏",
            group: "工作台",
            title: "司机送货数据驾驶舱",
            description: "汇总送货任务、绩效与签收质量数据。",
        },
        "delivery-tasks": {
            nav: "送货任务",
            group: "任务管理",
            title: "送货任务",
            description: "查看待送货任务并维护任务明细。",
        },
        "pickup-tasks": {
            nav: "提货任务",
            group: "任务管理",
            title: "提货任务",
            description: "接收提货任务、预约月台并确认现场提货。",
        },
        "check-in": {
            nav: "司机签到",
            group: "现场管理",
            title: "司机签到",
            description: "录入到仓车辆并选择对应提货单号完成签到。",
        },
        queue: {
            nav: "排队查看",
            group: "现场管理",
            title: "提货车辆排队信息",
            description: "实时查看排队顺序、车辆状态与仓库交接人。",
        },
        "delivery-records": {
            nav: "送货记录",
            group: "提送货记录",
            title: "送货记录",
            description: "查询历史送货记录与入库明细。",
        },
        "pickup-records": {
            nav: "提货记录",
            group: "提送货记录",
            title: "提货记录",
            description: "查询历史提货单据与商品明细。",
        },
        feedback: {
            nav: "反馈/投诉",
            group: "辅助功能",
            title: "反馈 / 投诉",
            description: "提交运输异常反馈，跟进客服处理进度。",
        },
        profile: {
            nav: "个人中心",
            group: "辅助功能",
            title: "个人中心",
            description: "查看司机档案、车辆信息与账号安全设置。",
        },
    };

    const navGroups = [
        { title: "工作台", keys: ["home", "dashboard"] },
        { title: "任务管理", keys: ["delivery-tasks", "pickup-tasks"] },
        { title: "现场管理", keys: ["check-in", "queue"] },
        { title: "提送货记录", keys: ["delivery-records", "pickup-records"] },
        { title: "辅助功能", keys: ["feedback", "profile"] },
    ];

    const appConfig = window.APP_CONFIG || { pageKey: "home" };
    const currentPageKey = pageDefinitions[appConfig.pageKey]
        ? appConfig.pageKey
        : "home";

    const homeRows = reactive([
        {
            anId: "AN202611300018",
            freightOrderCode: "FO202611300032",
            anDate: "2026-11-30",
            contactName: "陈先生",
            hblNo: "HBL-SZX-260118",
            containerNo: "TCLU5629184",
            ataDate: "2026-11-30",
            completedStatus: "待完成",
            createByName: "张三丰",
            createTime: "2026-11-30 08:35:12",
            storeLocation: "A02-03",
            portOfDischarging: "深圳蛇口",
            invoiceContractNo: "INV-20261130-18",
            toAddress: "深圳市宝安区航城街道物流园 6 号仓",
            quantity: 36,
            grossWeight: 1260,
            grossWeightUnit: "KG",
            vesselTruckNo: "粤B·D8F62",
            portOfLoading: "广州南沙",
            contactEmail: "chen@example.com",
        },
        {
            anId: "AN202611300009",
            freightOrderCode: "FO202611300014",
            anDate: "2026-11-30",
            contactName: "李女士",
            hblNo: "HBL-GZ-260209",
            containerNo: "CXDU2081356",
            ataDate: "2026-11-29",
            completedStatus: "已完成",
            createByName: "张三丰",
            createTime: "2026-11-30 07:48:23",
            storeLocation: "B01-12",
            portOfDischarging: "深圳盐田",
            invoiceContractNo: "INV-20261129-63",
            toAddress: "广州市白云区机场路配送中心",
            quantity: 18,
            grossWeight: 620,
            grossWeightUnit: "KG",
            vesselTruckNo: "粤B·D8F62",
            portOfLoading: "宁波北仑",
            contactEmail: "li@example.com",
        },
        {
            anId: "AN202611290025",
            freightOrderCode: "FO202611290057",
            anDate: "2026-11-29",
            contactName: "周经理",
            hblNo: "HBL-NB-260127",
            containerNo: "OOLU9036241",
            ataDate: "2026-11-29",
            completedStatus: "已完成",
            createByName: "张三丰",
            createTime: "2026-11-29 16:12:36",
            storeLocation: "C03-08",
            portOfDischarging: "东莞港",
            invoiceContractNo: "INV-20261129-51",
            toAddress: "东莞市南城街道科创路 18 号",
            quantity: 52,
            grossWeight: 2140,
            grossWeightUnit: "KG",
            vesselTruckNo: "粤B·D8F62",
            portOfLoading: "厦门港",
            contactEmail: "zhou@example.com",
        },
        {
            anId: "AN202611280013",
            freightOrderCode: "FO202611280021",
            anDate: "2026-11-28",
            contactName: "吴先生",
            hblNo: "HBL-SZ-260214",
            containerNo: "SEGU3467830",
            ataDate: "2026-11-28",
            completedStatus: "已完成",
            createByName: "张三丰",
            createTime: "2026-11-28 13:26:12",
            storeLocation: "A01-06",
            portOfDischarging: "深圳蛇口",
            invoiceContractNo: "INV-20261128-15",
            toAddress: "佛山市顺德区北滘镇物流中心",
            quantity: 24,
            grossWeight: 850,
            grossWeightUnit: "KG",
            vesselTruckNo: "粤B·D8F62",
            portOfLoading: "广州南沙",
            contactEmail: "wu@example.com",
        },
    ]);

    const deliveryTasks = reactive([
        {
            orderCode: "DO202611300008",
            providerShortName: "深圳市禾川供应链",
            sourceCode: "PO202611280036",
            storageName: "深圳前海中心仓",
            consignorName: "中科物联",
            orderStatus: "待送达",
            quantity: 42,
            weight: "1.86 吨",
            deliveryAddress: "深圳市南山区科技园科苑路 15 号",
            contact: "王女士 138****6291",
            appointment: "2026-11-30 14:30",
        },
        {
            orderCode: "DO202611300006",
            providerShortName: "广州顺达物流",
            sourceCode: "PO202611270019",
            storageName: "广州白云综合仓",
            consignorName: "诚信贸易",
            orderStatus: "运输中",
            quantity: 18,
            weight: "0.72 吨",
            deliveryAddress: "广州市天河区高普路 38 号",
            contact: "赵先生 136****1874",
            appointment: "2026-11-30 16:00",
        },
        {
            orderCode: "DO202611290015",
            providerShortName: "东莞联和运输",
            sourceCode: "PO202611260044",
            storageName: "东莞松山湖仓",
            consignorName: "北京翼龙科技有限公司",
            orderStatus: "已签收",
            quantity: 65,
            weight: "2.45 吨",
            deliveryAddress: "东莞市松山湖园区工业北路 6 号",
            contact: "刘先生 139****5026",
            appointment: "2026-11-29 10:30",
        },
        {
            orderCode: "DO202611290004",
            providerShortName: "佛山捷运物流",
            sourceCode: "PO202611260008",
            storageName: "佛山顺德仓",
            consignorName: "灯具销售商",
            orderStatus: "已签收",
            quantity: 12,
            weight: "0.48 吨",
            deliveryAddress: "佛山市顺德区乐从镇新桂路 9 号",
            contact: "何女士 135****3189",
            appointment: "2026-11-29 09:00",
        },
    ]);

    const pickupTasks = reactive([
        {
            wayBillCode: "SO202611300012",
            processResults: "待接单",
            distributionSite: "提货",
            clientShortName: "深圳市云仓科技有限公司",
            consigneeName: "陈先生",
            shippingAddress: "深圳前海中心仓 A 区月台",
            express: "顺丰速运",
            totalQuantityOrder: 28,
            amount: "￥12,680",
            weight: "860 KG",
            remark: "冷链货物，优先安排",
            orderCode: "SO202611300012",
            truckNo: "粤B·D8F62",
            driverName: "张三丰",
            driverTel: "186****4033",
            appointmentTime: "2026-11-30 13:30",
            platformName: "A-03 月台",
            timeWindow: "13:30 - 14:00",
        },
        {
            wayBillCode: "SO202611300018",
            processResults: "待提货",
            distributionSite: "提货",
            clientShortName: "广州华贸供应链",
            consigneeName: "李女士",
            shippingAddress: "广州白云综合仓 B 区月台",
            express: "京东物流",
            totalQuantityOrder: 45,
            amount: "￥18,240",
            weight: "1.26 吨",
            remark: "含易碎品，轻拿轻放",
            orderCode: "SO202611300018",
            truckNo: "粤B·D8F62",
            driverName: "张三丰",
            driverTel: "186****4033",
            appointmentTime: "2026-11-30 15:00",
            platformName: "B-01 月台",
            timeWindow: "15:00 - 15:30",
        },
        {
            wayBillCode: "SO202611290026",
            processResults: "已提货",
            distributionSite: "提货",
            clientShortName: "东莞佳合电子",
            consigneeName: "周经理",
            shippingAddress: "东莞松山湖仓 C 区月台",
            express: "德邦快递",
            totalQuantityOrder: 16,
            amount: "￥6,890",
            weight: "520 KG",
            remark: "已装车",
            orderCode: "SO202611290026",
            truckNo: "粤B·D8F62",
            driverName: "张三丰",
            driverTel: "186****4033",
            appointmentTime: "2026-11-29 16:30",
            platformName: "C-02 月台",
            timeWindow: "16:30 - 17:00",
        },
        {
            wayBillCode: "SO202611290009",
            processResults: "已提货",
            distributionSite: "提货",
            clientShortName: "佛山灯具销售商",
            consigneeName: "何女士",
            shippingAddress: "佛山顺德仓 A 区月台",
            express: "中通快运",
            totalQuantityOrder: 10,
            amount: "￥3,560",
            weight: "310 KG",
            remark: "灯具外箱有加固",
            orderCode: "SO202611290009",
            truckNo: "粤B·D8F62",
            driverName: "张三丰",
            driverTel: "186****4033",
            appointmentTime: "2026-11-29 10:00",
            platformName: "A-01 月台",
            timeWindow: "10:00 - 10:30",
        },
    ]);

    const queueRows = reactive([
        ["01", "SO202611300012", "粤B·D8F62", "已签到", "提货", "超级管理员"],
        ["02", "SO202611300018", "粤B·F3P21", "待叫号", "提货", "陈立"],
        ["03", "SO202611300021", "粤A·8K9Q6", "装车中", "提货", "易软通001"],
        ["04", "SO202611300025", "粤B·6R2M8", "待叫号", "提货", "邓伟"],
        ["05", "SO202611290026", "粤S·2N7L5", "已完成", "提货", "超级管理员"],
        ["06", "SO202611290031", "粤B·A6C92", "待叫号", "提货", "测试账号1"],
        ["07", "SO202611290037", "粤L·9J4W1", "已签到", "提货", "陈立"],
        ["08", "SO202611290042", "粤B·5Q1X7", "待叫号", "提货", "易软通001"],
        ["09", "SO202611280015", "粤B·C8T30", "已完成", "提货", "超级管理员"],
        ["10", "SO202611280022", "粤A·7D5V9", "已完成", "提货", "baotou-test"],
    ]);

    const deliveryRecords = reactive([
        {
            enterCode: "PS202611300008",
            applyDate: "2026-11-30 09:25",
            orderType: "销售送货",
            consignorName: "中科物联",
            totalEnterQuantity: 42,
            weight: "1.86 吨",
            bigQtyTotal: "42 件 / ￥18,680",
            lpnCode: "LPN-20261130-018",
            nickName: "张三丰 / 配送部",
            sourceCode: "SO202611300012",
            truckNo: "粤B·D8F62",
            driverName: "张三丰",
            remark: "客户已现场验收",
        },
        {
            enterCode: "PS202611300006",
            applyDate: "2026-11-30 08:10",
            orderType: "调拨送货",
            consignorName: "诚信贸易",
            totalEnterQuantity: 18,
            weight: "0.72 吨",
            bigQtyTotal: "18 件 / ￥8,260",
            lpnCode: "LPN-20261130-009",
            nickName: "张三丰 / 配送部",
            sourceCode: "SO202611300018",
            truckNo: "粤B·D8F62",
            driverName: "张三丰",
            remark: "外包装完好",
        },
        {
            enterCode: "PS202611290015",
            applyDate: "2026-11-29 13:46",
            orderType: "销售送货",
            consignorName: "北京翼龙科技有限公司",
            totalEnterQuantity: 65,
            weight: "2.45 吨",
            bigQtyTotal: "65 件 / ￥26,900",
            lpnCode: "LPN-20261129-031",
            nickName: "张三丰 / 配送部",
            sourceCode: "SO202611290026",
            truckNo: "粤B·D8F62",
            driverName: "张三丰",
            remark: "客户签收单已上传",
        },
        {
            enterCode: "PS202611290004",
            applyDate: "2026-11-29 10:22",
            orderType: "销售送货",
            consignorName: "灯具销售商",
            totalEnterQuantity: 12,
            weight: "0.48 吨",
            bigQtyTotal: "12 件 / ￥4,880",
            lpnCode: "LPN-20261129-006",
            nickName: "张三丰 / 配送部",
            sourceCode: "SO202611290009",
            truckNo: "粤B·D8F62",
            driverName: "张三丰",
            remark: "客户仓库收货",
        },
    ]);

    const pickupRecords = reactive(
        pickupTasks.map((item) => ({
            ...item,
            processResults:
                item.processResults === "待接单" ? "已取消" : item.processResults,
        }))
    );

    const feedbackRows = reactive([
        {
            processResults: "处理中",
            wayBillCode: "SO202611300012",
            distributionSite: "客户要求下午 5 点前送达",
            consigneeName: "陈先生 138****3682",
            billingName: "深圳市云仓科技有限公司",
            totalQuantityOrder: "28 件 / 860 KG",
            remark: "收货地址门禁需提前登记",
            customerType: "配送异常",
            expressCode: "SF1459862300481",
            orderCode: "SO202611300012",
            resultType: "协调处理",
        },
        {
            processResults: "待处理",
            wayBillCode: "SO202611300018",
            distributionSite: "月台等待超过 30 分钟",
            consigneeName: "李女士 136****5108",
            billingName: "广州华贸供应链",
            totalQuantityOrder: "45 件 / 1.26 吨",
            remark: "现场已联系仓库调度",
            customerType: "月台等待",
            expressCode: "JDVA00261130018",
            orderCode: "SO202611300018",
            resultType: "",
        },
        {
            processResults: "已解决",
            wayBillCode: "SO202611290026",
            distributionSite: "外箱轻微破损，已拍照留证",
            consigneeName: "周经理 139****6812",
            billingName: "东莞佳合电子",
            totalQuantityOrder: "16 件 / 520 KG",
            remark: "客户确认商品无损坏",
            customerType: "货物破损",
            expressCode: "DBL2611290026",
            orderCode: "SO202611290026",
            resultType: "客户确认",
        },
    ]);

    const profiles = reactive([
        {
            name: "张三丰",
            status: "启用",
            carrier: "深圳前海运输",
            phone: "186****4033",
            truckNo: "粤B·D8F62",
            license: "2025-10-18 至 2031-10-17",
            idCard: "4403**********0812",
            address: "深圳市宝安区物流大道 8 号",
            createTime: "2026-01-09 15:17:53",
            current: true,
        },
        {
            name: "李建国",
            status: "启用",
            carrier: "广州顺达物流",
            phone: "135****9466",
            truckNo: "粤A·8K9Q6",
            license: "2026-01-15 至 2032-01-14",
            idCard: "4401**********2216",
            address: "广州市白云区机场路 58 号",
            createTime: "2026-01-08 10:22:18",
            current: false,
        },
        {
            name: "张留洋",
            status: "启用",
            carrier: "东莞联和运输",
            phone: "186****5678",
            truckNo: "粤S·2N7L5",
            license: "2025-12-05 至 2031-12-04",
            idCard: "4419**********0427",
            address: "东莞市松山湖大道 16 号",
            createTime: "2026-01-06 09:18:43",
            current: false,
        },
        {
            name: "张凌云",
            status: "启用",
            carrier: "佛山捷运物流",
            phone: "167****8720",
            truckNo: "粤L·9J4W1",
            license: "2026-02-12 至 2032-02-11",
            idCard: "4406**********3319",
            address: "佛山市顺德区乐从镇新桂路 9 号",
            createTime: "2026-01-03 16:40:11",
            current: false,
        },
    ]);

    const record = reactive({
        feedback: "...",
        parameterColumns: [
            "入库单号",
            "入库信息",
            "类型信息",
            "仓库货主",
            "数量/重量",
            "件数/金额",
            "箱号",
            "经手/部门",
            "其他信息",
        ],
    });

    const filters = reactive({
        homeKeyword: "",
        deliveryKeyword: "",
        pickupKeyword: "",
        deliveryRecordKeyword: "",
        pickupRecordKeyword: "",
        feedbackKeyword: "",
    });

    const signForm = reactive({
        driverName: "张三丰",
        phone: "186****4033",
        plateNo: "粤B·D8F62",
        warehouse: "深圳前海中心仓",
        orderCode: "SO202611300012",
        entryTime: "2026-11-30 13:30",
    });

    const modalForm = reactive({
        anId: "",
        freightOrderCode: "",
        storeLocation: "",
        hblNo: "",
        containerNo: "",
        anDate: "",
        contactName: "",
        contactEmail: "",
        portOfDischarging: "",
        portOfLoading: "",
        vesselTruckNo: "",
        invoiceContractNo: "",
        quantity: undefined,
        grossWeight: undefined,
        grossWeightUnit: "KG",
        ataDate: "",
        toAddress: "",
        orderCode: "",
        storageName: "",
        providerShortName: "",
        consignorName: "",
        driverName: "张三丰",
        driverTel: "186****4033",
        truckNo: "粤B·D8F62",
        appointmentDate: "2026-11-30",
        timeWindow: "13:30 - 14:00",
        platformName: "A-03 月台",
        customerType: "",
        expressCode: "",
        description: "",
        resultType: "协调处理",
        sortingRule: "by-product",
        smsTemplate: "异常处理进度通知",
        recipients: ["司机", "货主"],
        noticeMethods: ["短信", "站内消息"],
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    const mobileNavOpen = ref(false);
    const modalVisible = ref(false);
    const modalKey = ref("");
    const modalPayload = ref(null);
    const selectedOrderCodes = reactive(["SO202611300012"]);
    const parameterColumns = reactive([...record.parameterColumns]);

    const page = computed(
        () => pageDefinitions[appConfig.pageKey] || pageDefinitions.home
    );
    const activeKey = computed(() => appConfig.pageKey || "home");

    const navItems = computed(() =>
        navGroups.map((group) => ({
            ...group,
            items: group.keys.map((key) => ({
                key,
                label: pageDefinitions[key].nav,
                href: `page-${key}.html`,
            })),
        }))
    );

    const modalTitles = {
        "an-edit": "AN 单编辑",
        "an-delete": "删除确认",
        "an-complete": "确认完成",
        "delivery-task-edit": "新增送货任务",
        "pickup-import": "导入提货任务",
        "pickup-data-edit": "数据编辑",
        "pickup-product-selector": "商品选择器",
        "pickup-stock": "库存信息",
        "pickup-sorting-rule": "设置订单明细分拣规则",
        "pickup-delete": "删除提示",
        "pickup-tip": "提示",
        "pickup-accept": "确认接单",
        "pickup-confirm": "确认提货",
        "pickup-reservation": "提 / 送货预约",
        "pickup-vehicle": "录入车辆信息",
        "pickup-edit": "提货任务明细",
        "sign-select-order": "选择提货单号",
        "delivery-params": "参数设置",
        "delivery-data-edit": "数据编辑",
        "delivery-record-detail": "送货记录明细",
        "pickup-record-detail": "提货记录明细",
        "feedback-edit": "新建反馈 / 投诉",
        "feedback-followup": "跟进记录",
        "feedback-handle": "处理反馈 / 投诉",
        password: "修改密码",
    };

    const modalWidths = {
        "an-edit": 920,
        "delivery-task-edit": 880,
        "pickup-reservation": 760,
        "pickup-edit": 860,
        "delivery-record-detail": 780,
        "pickup-record-detail": 780,
        "feedback-edit": 640,
        "feedback-handle": 680,
        "feedback-followup": 680,
        password: 520,
        "pickup-import": 600,
        "pickup-product-selector": 760,
        "pickup-stock": 680,
        "pickup-sorting-rule": 620,
        "delivery-data-edit": 760,
        "sign-select-order": 760,
        "delivery-params": 560,
    };

    const modalTitle = computed(
        () => modalTitles[modalKey.value] || "信息"
    );
    const modalWidth = computed(() => modalWidths[modalKey.value] || 560);
    const isConfirmModal = computed(() =>
        [
            "an-delete",
            "an-complete",
            "pickup-accept",
            "pickup-confirm",
            "pickup-delete",
        ].includes(modalKey.value)
    );
    const isFormModal = computed(() =>
        [
            "an-edit",
            "delivery-task-edit",
            "pickup-reservation",
            "pickup-vehicle",
            "pickup-data-edit",
            "feedback-edit",
            "feedback-handle",
            "password",
        ].includes(modalKey.value)
    );

    const statusClass = (status) => {
        if (
            ["已完成", "已签收", "已解决", "启用", "已提货", "装车中"].includes(
                status
            )
        ) {
            return "tos-tag--success";
        }
        if (
            ["待完成", "待处理", "待送货", "待送达", "待叫号"].includes(status)
        ) {
            return "tos-tag--warning";
        }
        if (["处理中", "运输中", "已签到"].includes(status)) {
            return "tos-tag--primary";
        }
        if (["已取消", "异常"].includes(status)) {
            return "tos-tag--danger";
        }
        return "tos-tag--default";
    };

    const openModal = (key, payload = null) => {
        modalKey.value = key;
        modalPayload.value = payload;
        if (payload) {
            Object.assign(modalForm, {
                anId: payload.anId || "",
                freightOrderCode:
                    payload.freightOrderCode || payload.orderCode || "",
                storeLocation: payload.storeLocation || "",
                hblNo: payload.hblNo || "",
                containerNo: payload.containerNo || "",
                anDate: payload.anDate || "",
                contactName:
                    payload.contactName || payload.consigneeName || "",
                contactEmail: payload.contactEmail || "",
                portOfDischarging: payload.portOfDischarging || "",
                portOfLoading: payload.portOfLoading || "",
                vesselTruckNo:
                    payload.vesselTruckNo || payload.truckNo || "",
                invoiceContractNo: payload.invoiceContractNo || "",
                quantity:
                    payload.quantity ?? payload.totalQuantityOrder ?? undefined,
                grossWeight: payload.grossWeight ?? undefined,
                grossWeightUnit: payload.grossWeightUnit || "KG",
                ataDate: payload.ataDate || "",
                toAddress:
                    payload.toAddress ||
                    payload.shippingAddress ||
                    payload.deliveryAddress ||
                    "",
                orderCode:
                    payload.orderCode ||
                    payload.wayBillCode ||
                    payload.enterCode ||
                    "",
                storageName:
                    payload.storageName ||
                    payload.shippingAddress?.split(" ")[0] ||
                    "",
                providerShortName: payload.providerShortName || "",
                consignorName: payload.consignorName || "",
                clientShortName: payload.clientShortName || "",
                nickName: payload.nickName || "",
                driverName: payload.driverName || "张三丰",
                driverTel: payload.driverTel || "186****4033",
                truckNo: payload.truckNo || "粤B·D8F62",
                customerType: payload.customerType || "",
                expressCode: payload.expressCode || "",
                description: payload.remark || "",
                resultType: payload.resultType || "协调处理",
            });
        }
        modalVisible.value = true;
    };

    const closeModal = () => {
        modalVisible.value = false;
    };

    const submitModal = () => {
        if (modalKey.value === "password") {
            if (!modalForm.oldPassword) {
                message.warning("请输入原密码");
                return;
            }
            if (!modalForm.newPassword || modalForm.newPassword.length < 6) {
                message.warning("新密码至少 6 位");
                return;
            }
            if (modalForm.newPassword !== modalForm.confirmPassword) {
                message.warning("两次输入的新密码不一致");
                return;
            }
            message.success("密码修改成功");
        } else if (
            modalKey.value === "an-delete" ||
            modalKey.value === "pickup-delete"
        ) {
            message.success("任务已删除");
        } else if (modalKey.value === "an-complete") {
            if (modalPayload.value) {
                modalPayload.value.completedStatus = "已完成";
            }
            message.success("任务已标记完成");
        } else if (modalKey.value === "pickup-accept") {
            if (modalPayload.value) {
                modalPayload.value.processResults = "待提货";
            }
            message.success("已确认接单");
        } else if (modalKey.value === "pickup-confirm") {
            if (modalPayload.value) {
                modalPayload.value.processResults = "已提货";
            }
            message.success("已确认提货");
        } else if (modalKey.value === "delivery-params") {
            message.success("参数设置已保存");
        } else if (modalKey.value === "feedback-handle") {
            if (modalPayload.value) {
                modalPayload.value.processResults = "处理中";
            }
            message.success("处理结果已提交");
        } else if (modalForm.description && modalKey.value === "feedback-edit") {
            message.success("反馈已提交");
        } else {
            message.success("保存成功");
        }
        closeModal();
    };

    const signIn = () => {
        if (!signForm.plateNo.trim()) {
            message.warning("请输入车牌号");
            return;
        }
        message.success(`车辆 ${signForm.plateNo} 签到成功，排队号 01`);
    };

    const notify = (text) => {
        message.success(text);
    };

    const selectAllParameters = (checked) => {
        parameterColumns.splice(0);
        if (checked) {
            parameterColumns.push(...record.parameterColumns);
        }
    };

    const switchTerminal = (event) => {
        if (event.target.value) {
            window.location.href = event.target.value;
        }
    };

    const initializePage = () => {
        document.body.classList.add("app-ready");
        if (appConfig.modalKey) {
            window.setTimeout(() => {
                if (appConfig.modalKey === "an-edit") {
                    openModal(appConfig.modalKey, homeRows[0]);
                } else if (appConfig.modalKey === "pickup-accept") {
                    openModal(appConfig.modalKey, pickupTasks[0]);
                } else if (appConfig.modalKey === "pickup-confirm") {
                    openModal(appConfig.modalKey, pickupTasks[1]);
                } else if (appConfig.modalKey === "delivery-task-edit") {
                    openModal(appConfig.modalKey, deliveryTasks[0]);
                } else if (appConfig.modalKey === "delivery-record-detail") {
                    openModal(appConfig.modalKey, deliveryRecords[0]);
                } else if (appConfig.modalKey === "pickup-record-detail") {
                    openModal(appConfig.modalKey, pickupRecords[0]);
                } else if (appConfig.modalKey === "feedback-followup") {
                    openModal(appConfig.modalKey, feedbackRows[0]);
                } else if (appConfig.modalKey === "feedback-handle") {
                    openModal(appConfig.modalKey, feedbackRows[1]);
                } else if (appConfig.modalKey === "pickup-edit") {
                    openModal(appConfig.modalKey, pickupTasks[0]);
                } else if (appConfig.modalKey === "pickup-data-edit") {
                    openModal(appConfig.modalKey, pickupTasks[0]);
                } else if (appConfig.modalKey === "delivery-data-edit") {
                    openModal(appConfig.modalKey, deliveryRecords[0]);
                } else {
                    openModal(appConfig.modalKey);
                }
            }, 180);
        }
    };

    createApp({
        setup() {
            onMounted(initializePage);
            return {
                activeKey,
                appConfig,
                closeModal,
                deliveryRecords,
                deliveryTasks,
                feedbackRows,
                filters,
                homeRows,
                isConfirmModal,
                isFormModal,
                mobileNavOpen,
                modalForm,
                modalKey,
                modalPayload,
                modalTitle,
                modalVisible,
                modalWidth,
                navItems,
                notify,
                page,
                parameterColumns,
                pickupRecords,
                pickupTasks,
                profiles,
                queueRows,
                record,
                selectAllParameters,
                selectedOrderCodes,
                signForm,
                signIn,
                statusClass,
                submitModal,
                switchTerminal,
                openModal,
            };
        },
        template: `
<div class="tos-app">
  <aside class="tos-sidebar" :class="{ 'is-open': mobileNavOpen }">
    <div class="tos-brand">
      <div class="tos-brand__mark">TOS</div>
      <div class="tos-brand__copy">
        <strong>供应链协同</strong>
        <span>WMS Driver Workspace</span>
      </div>
    </div>
    <select class="tos-end-select" @change="switchTerminal">
      <option value="">WMS司机端 (000000)</option>
      <option value="../kim-wsm-平台端/index.html">WMS平台端</option>
      <option value="../kim-wms-PDA/index.html">WMS PDA端</option>
    </select>
    <nav class="tos-nav">
      <template v-for="group in navItems" :key="group.title">
        <div class="tos-nav__group-title">{{ group.title }}</div>
        <a
          v-for="item in group.items"
          :key="item.key"
          class="tos-nav__item"
          :class="{ 'is-active': activeKey === item.key }"
          :href="item.href"
          @click="mobileNavOpen = false"
        >{{ item.label }}</a>
      </template>
    </nav>
    <div class="tos-sidebar__footer">
      提送货任务与现场作业<br>
      当前账套：000000
    </div>
  </aside>

  <div class="tos-workspace">
    <header class="tos-topbar">
      <div class="tos-topbar__left">
        <button class="tos-menu-toggle" @click="mobileNavOpen = !mobileNavOpen">☰</button>
        <div class="tos-context">{{ page.group }} / <strong>{{ page.nav }}</strong></div>
        <a-input class="tos-search" placeholder="请输入运单号或功能名称" allow-clear />
      </div>
      <div class="tos-topbar__right">
        <span class="tos-context">公告 3</span>
        <span class="tos-context">帮助中心</span>
        <div class="tos-user"><span class="tos-avatar">张</span><span>张三丰</span></div>
      </div>
    </header>

    <main class="tos-content">
      <section class="tos-page" :class="{ 'tos-page--form': ['check-in', 'profile'].includes(activeKey) }">
        <div class="tos-page-head">
          <div>
            <h1>{{ page.title }}</h1>
            <p>{{ page.description }}</p>
          </div>
          <div class="tos-actions">
            <span class="tos-tag tos-tag--primary">WMS司机端</span>
            <a-button v-if="activeKey === 'home'" @click="openModal('an-edit', homeRows[0])">新建 AN 单</a-button>
            <a-button v-if="activeKey === 'dashboard'" @click="notify('数据已刷新')">刷新数据</a-button>
          </div>
        </div>

        <template v-if="activeKey === 'home'">
          <div class="tos-toolbar">
            <div class="tos-toolbar__left">
              <a-button @click="notify('列表已刷新')">刷新</a-button>
              <a-button danger @click="openModal('an-delete', homeRows[0])">删除</a-button>
            </div>
            <div class="tos-toolbar__right">
              <a-input v-model:value="filters.homeKeyword" class="tos-search" placeholder="AN 单 ID / 主单单号" allow-clear />
              <a-button>高级筛选</a-button>
              <a-button @click="filters.homeKeyword = ''">重置</a-button>
            </div>
          </div>
          <div class="tos-table-wrap">
            <table class="tos-table">
              <thead>
                <tr>
                  <th style="width: 150px">AN 单 ID</th>
                  <th style="width: 150px">主单单号</th>
                  <th style="width: 108px">日期 / DATE</th>
                  <th style="width: 110px">联系人 / ANNT</th>
                  <th style="width: 140px">HBL</th>
                  <th style="width: 130px">柜号</th>
                  <th style="width: 108px">ATA DATE</th>
                  <th style="width: 95px">状态</th>
                  <th style="width: 100px">创建人</th>
                  <th style="width: 150px">创建时间</th>
                  <th class="text-right" style="width: 130px">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in homeRows.filter(item => !filters.homeKeyword || item.anId.includes(filters.homeKeyword) || item.freightOrderCode.includes(filters.homeKeyword))" :key="row.anId">
                  <td class="code">{{ row.anId }}</td>
                  <td>{{ row.freightOrderCode }}</td>
                  <td>{{ row.anDate }}</td>
                  <td>{{ row.contactName }}</td>
                  <td>{{ row.hblNo }}</td>
                  <td>{{ row.containerNo }}</td>
                  <td>{{ row.ataDate }}</td>
                  <td><span class="tos-tag" :class="statusClass(row.completedStatus)">{{ row.completedStatus }}</span></td>
                  <td>{{ row.createByName }}</td>
                  <td>{{ row.createTime }}</td>
                  <td class="text-right nowrap">
                    <button class="tos-link-btn" @click="openModal('an-edit', row)">查看</button>
                    <button v-if="row.completedStatus !== '已完成'" class="tos-link-btn" @click="openModal('an-complete', row)">完成</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="tos-pagination">
            <span>1 / 1 共：{{ homeRows.length }} 项</span>
            <div class="tos-pages">
              <button class="tos-page-btn">‹</button>
              <button class="tos-page-btn is-active">1</button>
              <button class="tos-page-btn">›</button>
            </div>
          </div>
        </template>

        <template v-else-if="activeKey === 'dashboard'">
          <div class="tos-dashboard">
            <div class="tos-metric-grid">
              <div class="tos-metric" v-for="item in [
                ['送货订单数', '486', '较上周 +8.2%', true],
                ['待送订单数', '72', '优先处理 18 单', false],
                ['送货商品数量', '21,840', '含组合件 3,240 件', false],
                ['送货总金额', '￥8,620,000', '本周新增预估回款 ￥1,250,000', false],
                ['退货商品数量', '640', '退货率 2.9%，需关注标签贴附', false]
              ]" :key="item[0]">
                <div class="tos-metric__label">{{ item[0] }}</div>
                <div class="tos-metric__value">{{ item[1] }}</div>
                <div class="tos-metric__foot" :class="{ 'is-primary': item[3] }">{{ item[2] }}</div>
              </div>
            </div>
            <h2 class="tos-section-title">绩效统计</h2>
            <div class="tos-performance-grid">
              <div v-for="item in [
                [95, '送货准时率', '目标 ≥ 95%'],
                [91, 'ASN 准确率', '发货信息与实物一致性'],
                [97, '标签符合率', '条码、批次、唛头等准确'],
                [93, '收货一次合格率', '目标 ≥ 93%']
              ]" :key="item[1]" class="tos-ring-card">
                <div class="tos-ring" :style="{ '--ring': item[0] + '%' }"><strong>{{ item[0] }}%</strong></div>
                <h3>{{ item[1] }}</h3>
                <p>{{ item[2] }}</p>
              </div>
            </div>
            <div class="tos-chart-grid">
              <div class="tos-chart-card">
                <div class="tos-chart-card__head">
                  <h3>近 7 日送货趋势</h3>
                  <span class="tos-chart-legend">送货订单数</span>
                </div>
                <svg class="tos-line-chart" viewBox="0 0 720 220" preserveAspectRatio="none">
                  <line v-for="y in [34, 74, 114, 154, 194]" :key="y" x1="38" :y1="y" x2="700" :y2="y" class="grid" />
                  <path class="fill" d="M42 168 L146 153 L250 174 L354 163 L458 146 L562 119 L666 153 L666 205 L42 205 Z" />
                  <path class="line" d="M42 168 L146 153 L250 174 L354 163 L458 146 L562 119 L666 153" />
                  <g>
                    <circle cx="42" cy="168" r="5" class="dot" />
                    <circle cx="146" cy="153" r="5" class="dot" />
                    <circle cx="250" cy="174" r="5" class="dot" />
                    <circle cx="354" cy="163" r="5" class="dot" />
                    <circle cx="458" cy="146" r="5" class="dot" />
                    <circle cx="562" cy="119" r="5" class="dot" />
                    <circle cx="666" cy="153" r="5" class="dot" />
                  </g>
                  <g font-size="10" fill="#999">
                    <text x="34" y="216">11-24</text><text x="138" y="216">11-25</text>
                    <text x="242" y="216">11-26</text><text x="346" y="216">11-27</text>
                    <text x="450" y="216">11-28</text><text x="554" y="216">11-29</text>
                    <text x="658" y="216">11-30</text>
                  </g>
                </svg>
              </div>
              <div class="tos-chart-card">
                <div class="tos-chart-card__head">
                  <h3>交付质量趋势</h3>
                  <span class="tos-chart-legend">最近 7 天</span>
                </div>
                <svg class="tos-line-chart" viewBox="0 0 420 220" preserveAspectRatio="none">
                  <line v-for="y in [34, 74, 114, 154, 194]" :key="y" x1="32" :y1="y" x2="402" :y2="y" class="grid" />
                  <path class="fill" d="M32 142 L91 147 L150 115 L209 131 L268 113 L327 128 L386 98 L386 202 L32 202 Z" />
                  <path class="line" d="M32 142 L91 147 L150 115 L209 131 L268 113 L327 128 L386 98" />
                  <g font-size="10" fill="#999">
                    <text x="26" y="214">11-24</text><text x="85" y="214">11-25</text>
                    <text x="144" y="214">11-26</text><text x="203" y="214">11-27</text>
                    <text x="262" y="214">11-28</text><text x="321" y="214">11-29</text>
                    <text x="380" y="214">11-30</text>
                  </g>
                </svg>
              </div>
            </div>
          </div>
        </template>

        <template v-else-if="activeKey === 'delivery-tasks'">
          <div class="tos-toolbar">
            <div class="tos-toolbar__left">
              <a-button @click="notify('列表已刷新')">刷新</a-button>
              <a-button type="primary" @click="openModal('delivery-task-edit')">新建送货任务</a-button>
            </div>
            <div class="tos-toolbar__right">
              <a-input v-model:value="filters.deliveryKeyword" class="tos-search" placeholder="请输入预到货单号" allow-clear />
              <a-button>搜索</a-button>
              <a-button @click="filters.deliveryKeyword = ''">重置</a-button>
              <a-button>高级筛选</a-button>
            </div>
          </div>
          <div class="tos-table-wrap">
            <table class="tos-table">
              <thead>
                <tr>
                  <th style="width: 180px">单据编号</th>
                  <th>往来单位</th>
                  <th style="width: 220px">状态 / 数量</th>
                  <th style="width: 160px">预约送达时间</th>
                  <th style="width: 140px">送货车辆</th>
                  <th class="text-right" style="width: 130px">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in deliveryTasks.filter(item => !filters.deliveryKeyword || item.orderCode.includes(filters.deliveryKeyword))" :key="row.orderCode">
                  <td class="code">{{ row.orderCode }}</td>
                  <td>
                    {{ row.providerShortName }}
                    <span class="sub">{{ row.storageName }} · {{ row.consignorName }}</span>
                  </td>
                  <td>
                    <span class="tos-tag" :class="statusClass(row.orderStatus)">{{ row.orderStatus }}</span>
                    <span class="sub">{{ row.quantity }} 件 / {{ row.weight }}</span>
                  </td>
                  <td>{{ row.appointment }}</td>
                  <td>粤B·D8F62</td>
                  <td class="text-right nowrap">
                    <button class="tos-link-btn" @click="openModal('delivery-task-edit', row)">查看</button>
                    <button class="tos-link-btn" @click="openModal('delivery-task-edit', row)">编辑</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="tos-pagination">
            <span>1 / 1 共：{{ deliveryTasks.length }} 项</span>
            <div class="tos-pages"><button class="tos-page-btn">‹</button><button class="tos-page-btn is-active">1</button><button class="tos-page-btn">›</button></div>
          </div>
        </template>

        <template v-else-if="activeKey === 'pickup-tasks'">
          <div class="tos-toolbar">
            <div class="tos-toolbar__left">
              <a-button @click="notify('列表已刷新')">刷新</a-button>
              <a-button type="primary" @click="openModal('pickup-import')">导入</a-button>
              <a-button @click="openModal('pickup-accept', pickupTasks[0])">确认接单</a-button>
              <a-button @click="openModal('pickup-confirm', pickupTasks[1])">确认提货</a-button>
            </div>
            <div class="tos-toolbar__right">
              <a-input v-model:value="filters.pickupKeyword" class="tos-search" placeholder="通过关键字搜索" allow-clear />
              <a-button>搜索</a-button>
              <a-button @click="filters.pickupKeyword = ''">重置</a-button>
              <a-button>高级筛选</a-button>
            </div>
          </div>
          <div class="tos-table-wrap">
            <table class="tos-table" style="min-width: 1500px">
              <thead>
                <tr>
                  <th style="width: 150px">单号</th>
                  <th style="width: 110px">状态信息</th>
                  <th style="width: 90px">类型</th>
                  <th style="width: 190px">往来客户</th>
                  <th style="width: 110px">收货客户</th>
                  <th style="width: 220px">收货地址</th>
                  <th style="width: 120px">快递</th>
                  <th style="width: 100px">数量合计</th>
                  <th style="width: 140px">金额 / 重量</th>
                  <th style="width: 190px">其他信息</th>
                  <th style="width: 150px">创建时间</th>
                  <th class="text-right" style="width: 180px">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in pickupTasks.filter(item => !filters.pickupKeyword || item.wayBillCode.includes(filters.pickupKeyword) || item.clientShortName.includes(filters.pickupKeyword))" :key="row.wayBillCode">
                  <td class="code">{{ row.wayBillCode }}</td>
                  <td><span class="tos-tag" :class="statusClass(row.processResults)">{{ row.processResults }}</span></td>
                  <td>{{ row.distributionSite }}</td>
                  <td>{{ row.clientShortName }}</td>
                  <td>{{ row.consigneeName }}</td>
                  <td>{{ row.shippingAddress }}</td>
                  <td>{{ row.express }}</td>
                  <td>{{ row.totalQuantityOrder }}</td>
                  <td>{{ row.amount }}<span class="sub">{{ row.weight }}</span></td>
                  <td>{{ row.remark }}</td>
                  <td>{{ row.appointmentTime }}</td>
                  <td class="text-right nowrap">
                    <button class="tos-link-btn" @click="openModal('pickup-edit', row)">查看</button>
                    <button class="tos-link-btn" @click="openModal('pickup-reservation', row)">预约</button>
                    <button class="tos-link-btn" @click="openModal('pickup-vehicle', row)">车辆</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="tos-pagination">
            <span>1 / 1 共：{{ pickupTasks.length }} 项</span>
            <div class="tos-pages"><button class="tos-page-btn">‹</button><button class="tos-page-btn is-active">1</button><button class="tos-page-btn">›</button></div>
          </div>
        </template>

        <template v-else-if="activeKey === 'check-in'">
          <div class="tos-form-card">
            <div class="tos-form-card__head">
              <strong>签到操作</strong>
              <a-button type="link" @click="notify('已进入看板展示模式')">全屏显示</a-button>
            </div>
            <div class="tos-form-card__body">
              <div class="tos-sign-row">
                <label>司机名称</label>
                <a-input v-model:value="signForm.driverName" readonly />
              </div>
              <div class="tos-sign-row">
                <label>司机电话</label>
                <a-input v-model:value="signForm.phone" readonly />
              </div>
              <div class="tos-sign-row">
                <label>车牌号 <span style="color: #f5222d">*</span></label>
                <a-input v-model:value="signForm.plateNo" placeholder="请输入车牌号" />
              </div>
              <div class="tos-sign-row">
                <label>签到仓库</label>
                <a-select v-model:value="signForm.warehouse">
                  <a-select-option value="深圳前海中心仓">深圳前海中心仓</a-select-option>
                  <a-select-option value="广州白云综合仓">广州白云综合仓</a-select-option>
                  <a-select-option value="东莞松山湖仓">东莞松山湖仓</a-select-option>
                </a-select>
              </div>
              <div class="tos-sign-row">
                <label>提货单号</label>
                <div style="display: flex; gap: 8px">
                  <a-input v-model:value="signForm.orderCode" readonly style="flex: 1" />
                  <a-button @click="openModal('sign-select-order')">选择单号</a-button>
                </div>
              </div>
              <div class="tos-sign-row">
                <label>预约进场时间</label>
                <a-input v-model:value="signForm.entryTime" readonly />
              </div>
              <div class="tos-sign-submit">
                <a-button type="primary" size="large" @click="signIn">签到</a-button>
              </div>
            </div>
          </div>
        </template>

        <template v-else-if="activeKey === 'queue'">
          <div class="tos-toolbar">
            <div class="tos-toolbar__left">
              <span class="tos-tag tos-tag--primary">实时更新 · 每 30 秒</span>
              <span class="tos-context">当前排队 <strong>10</strong> 辆</span>
            </div>
            <div class="tos-toolbar__right">
              <a-button @click="notify('排队信息已刷新')">刷新</a-button>
            </div>
          </div>
          <div class="tos-queue-board">
            <div class="tos-queue-board__title">
              <h2>重庆 xxxx 物流有限公司</h2>
              <p>提货车辆排队信息</p>
            </div>
            <div class="tos-table-wrap">
              <table class="tos-table tos-queue-table" style="min-width: 820px">
                <thead>
                  <tr><th style="width: 90px">序号</th><th>提货单号</th><th>提货车牌号</th><th>当前状态</th><th style="width: 100px">类型</th><th>仓库交接人</th></tr>
                </thead>
                <tbody>
                  <tr v-for="row in queueRows" :key="row[0]">
                    <td>{{ row[0] }}</td><td class="code">{{ row[1] }}</td><td>{{ row[2] }}</td>
                    <td><span class="tos-tag" :class="statusClass(row[3])">{{ row[3] }}</span></td>
                    <td>{{ row[4] }}</td><td>{{ row[5] }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p style="margin: 14px 0 0; color: #999; font-size: 11px">注：以上信息为实时调度看板示例数据。</p>
          </div>
        </template>

        <template v-else-if="activeKey === 'delivery-records'">
          <div class="tos-toolbar">
            <div class="tos-toolbar__left">
              <a-button @click="notify('列表已刷新')">刷新</a-button>
              <a-button type="primary" @click="notify('送货记录导出任务已创建')">导出</a-button>
            </div>
            <div class="tos-toolbar__right">
              <a-input v-model:value="filters.deliveryRecordKeyword" class="tos-search" placeholder="通过关键字搜索" allow-clear />
              <a-button>搜索</a-button>
              <a-button @click="filters.deliveryRecordKeyword = ''">重置</a-button>
              <a-button>高级筛选</a-button>
              <a-button @click="openModal('delivery-params')">参数设置</a-button>
            </div>
          </div>
          <div class="tos-table-wrap">
            <table class="tos-table" style="min-width: 1300px">
              <thead>
                <tr><th v-for="column in parameterColumns" :key="column">{{ column }}</th><th class="text-right" style="width: 120px">操作</th></tr>
              </thead>
              <tbody>
                <tr v-for="row in deliveryRecords" :key="row.enterCode">
                  <td class="code">{{ row.enterCode }}</td>
                  <td>{{ row.applyDate }}</td>
                  <td>{{ row.orderType }}</td>
                  <td>{{ row.consignorName }}</td>
                  <td>{{ row.totalEnterQuantity }} / {{ row.weight }}</td>
                  <td>{{ row.bigQtyTotal }}</td>
                  <td>{{ row.lpnCode }}</td>
                  <td>{{ row.nickName }}</td>
                  <td>{{ row.remark }}</td>
                  <td class="text-right"><button class="tos-link-btn" @click="openModal('delivery-record-detail', row)">查看</button></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="tos-pagination">
            <span>1 / 1 共：{{ deliveryRecords.length }} 项</span>
            <div class="tos-pages"><button class="tos-page-btn">‹</button><button class="tos-page-btn is-active">1</button><button class="tos-page-btn">›</button></div>
          </div>
        </template>

        <template v-else-if="activeKey === 'pickup-records'">
          <div class="tos-toolbar">
            <div class="tos-toolbar__left">
              <a-button @click="notify('列表已刷新')">刷新</a-button>
            </div>
            <div class="tos-toolbar__right">
              <a-input v-model:value="filters.pickupRecordKeyword" class="tos-search" placeholder="请输入出库单号" allow-clear />
              <a-button>搜索</a-button>
              <a-button @click="filters.pickupRecordKeyword = ''">重置</a-button>
              <a-button>高级筛选</a-button>
            </div>
          </div>
          <div class="tos-table-wrap">
            <table class="tos-table">
              <thead>
                <tr><th style="width: 170px">单据编号</th><th>往来单位</th><th style="width: 180px">状态 / 数量</th><th style="width: 160px">提货时间</th><th class="text-right" style="width: 110px">操作</th></tr>
              </thead>
              <tbody>
                <tr v-for="row in pickupRecords.filter(item => !filters.pickupRecordKeyword || item.orderCode.includes(filters.pickupRecordKeyword))" :key="row.orderCode">
                  <td class="code">{{ row.orderCode }}</td>
                  <td>{{ row.clientShortName }}<span class="sub">{{ row.shippingAddress }}</span></td>
                  <td><span class="tos-tag" :class="statusClass(row.processResults)">{{ row.processResults }}</span><span class="sub">{{ row.totalQuantityOrder }} 件 / {{ row.weight }}</span></td>
                  <td>{{ row.appointmentTime }}</td>
                  <td class="text-right"><button class="tos-link-btn" @click="openModal('pickup-record-detail', row)">查看</button></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="tos-pagination">
            <span>1 / 1 共：{{ pickupRecords.length }} 项</span>
            <div class="tos-pages"><button class="tos-page-btn">‹</button><button class="tos-page-btn is-active">1</button><button class="tos-page-btn">›</button></div>
          </div>
        </template>

        <template v-else-if="activeKey === 'feedback'">
          <div class="tos-toolbar">
            <div class="tos-toolbar__left">
              <a-button @click="notify('列表已刷新')">刷新</a-button>
              <a-button type="primary" @click="openModal('feedback-edit')">新建反馈</a-button>
            </div>
            <div class="tos-toolbar__right">
              <a-input v-model:value="filters.feedbackKeyword" class="tos-search" placeholder="订单号搜索" allow-clear />
              <a-button>搜索</a-button>
              <a-button @click="filters.feedbackKeyword = ''">重置</a-button>
              <a-button>高级筛选</a-button>
            </div>
          </div>
          <div class="tos-table-wrap">
            <table class="tos-table" style="min-width: 1360px">
              <thead>
                <tr><th style="width: 150px">操作</th><th style="width: 150px">订单号</th><th style="width: 100px">状态信息</th><th style="width: 210px">其他信息</th><th style="width: 150px">收货人信息</th><th style="width: 180px">发货人</th><th style="width: 150px">合计</th><th>备注</th></tr>
              </thead>
              <tbody>
                <tr v-for="row in feedbackRows.filter(item => !filters.feedbackKeyword || item.orderCode.includes(filters.feedbackKeyword))" :key="row.orderCode">
                  <td class="nowrap">
                    <button class="tos-link-btn" @click="openModal('feedback-handle', row)">处理</button>
                    <button class="tos-link-btn" @click="openModal('feedback-followup', row)">跟进</button>
                  </td>
                  <td class="code">{{ row.orderCode }}</td>
                  <td><span class="tos-tag" :class="statusClass(row.processResults)">{{ row.processResults }}</span></td>
                  <td>{{ row.customerType }}<span class="sub">{{ row.distributionSite }}</span></td>
                  <td>{{ row.consigneeName }}</td>
                  <td>{{ row.billingName }}<span class="sub">{{ row.expressCode }}</span></td>
                  <td>{{ row.totalQuantityOrder }}</td>
                  <td>{{ row.remark }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="tos-pagination">
            <span>1 / 1 共：{{ feedbackRows.length }} 项</span>
            <div class="tos-pages"><button class="tos-page-btn">‹</button><button class="tos-page-btn is-active">1</button><button class="tos-page-btn">›</button></div>
          </div>
        </template>

        <template v-else-if="activeKey === 'profile'">
          <div class="tos-profile-grid">
            <article v-for="profile in profiles" :key="profile.name" class="tos-profile-card">
              <div class="tos-profile-card__head">
                <div class="tos-profile-card__identity">
                  <div class="tos-profile-card__avatar">{{ profile.name.slice(0, 1) }}</div>
                  <div><strong>{{ profile.name }}</strong><span>{{ profile.current ? '当前登录司机' : '配送司机' }}</span></div>
                </div>
                <span class="tos-tag tos-tag--success">{{ profile.status }}</span>
              </div>
              <div class="tos-profile-card__body">
                <div class="tos-info-list">
                  <div class="tos-info-row"><span>联系电话</span><strong>{{ profile.phone }}</strong></div>
                  <div class="tos-info-row"><span>所属承运商</span><strong>{{ profile.carrier }}</strong></div>
                  <div class="tos-info-row"><span>绑定车牌号</span><strong>{{ profile.truckNo }}</strong></div>
                  <div class="tos-info-row"><span>驾驶证有效期</span><strong>{{ profile.license }}</strong></div>
                  <div class="tos-info-row"><span>身份证号</span><strong>{{ profile.idCard }}</strong></div>
                  <div class="tos-info-row"><span>联系地址</span><strong>{{ profile.address }}</strong></div>
                  <div class="tos-info-row"><span>创建时间</span><strong>{{ profile.createTime }}</strong></div>
                </div>
              </div>
              <div class="tos-profile-card__footer">
                <a-button type="link" @click="openModal('password', profile)">修改密码</a-button>
              </div>
            </article>
          </div>
        </template>
      </section>
    </main>
  </div>

  <a-modal
    :open="modalVisible"
    :title="modalTitle"
    :width="modalWidth"
    :mask-closable="false"
    :destroy-on-close="false"
    @cancel="closeModal"
  >
    <template #footer>
      <a-button @click="closeModal">取消</a-button>
      <a-button
        v-if="!['an-delete', 'pickup-delete', 'feedback-followup', 'delivery-record-detail', 'pickup-record-detail', 'pickup-edit', 'pickup-stock', 'pickup-tip', 'sign-select-order'].includes(modalKey)"
        type="primary"
        @click="submitModal"
      >{{ isConfirmModal ? '确定' : (modalKey === 'pickup-import' ? '开始导入' : '保存') }}</a-button>
      <a-button v-if="['an-delete', 'pickup-delete'].includes(modalKey)" danger type="primary" @click="submitModal">删除</a-button>
      <a-button v-if="['feedback-followup', 'delivery-record-detail', 'pickup-record-detail', 'pickup-edit', 'pickup-stock', 'pickup-tip', 'sign-select-order'].includes(modalKey)" @click="closeModal">关闭</a-button>
    </template>

    <template v-if="modalKey === 'an-edit'">
      <a-form layout="vertical" class="tos-modal-form">
        <div class="tos-form-grid">
          <a-form-item label="AN 单 ID"><a-input v-model:value="modalForm.anId" /></a-form-item>
          <a-form-item label="单号 / NO#"><a-input v-model:value="modalForm.freightOrderCode" /></a-form-item>
          <a-form-item label="仓储位置 / STORE LOCATION"><a-input v-model:value="modalForm.storeLocation" /></a-form-item>
          <a-form-item label="分提单 / HBL"><a-input v-model:value="modalForm.hblNo" /></a-form-item>
          <a-form-item label="柜号 / CONTAINER NO"><a-input v-model:value="modalForm.containerNo" /></a-form-item>
          <a-form-item label="日期 / DATE"><a-input v-model:value="modalForm.anDate" /></a-form-item>
          <a-form-item label="联系人 / ANNT"><a-input v-model:value="modalForm.contactName" /></a-form-item>
          <a-form-item label="邮箱 / EMAIL"><a-input v-model:value="modalForm.contactEmail" /></a-form-item>
          <a-form-item label="卸货港 / PORT OF DISCHARGING"><a-input v-model:value="modalForm.portOfDischarging" /></a-form-item>
          <a-form-item label="起运港 / PORT OF LOADING"><a-input v-model:value="modalForm.portOfLoading" /></a-form-item>
          <a-form-item label="船名车牌 / VESSEL TRUCK NO."><a-input v-model:value="modalForm.vesselTruckNo" /></a-form-item>
          <a-form-item label="发票合同号 / INV CN NO."><a-input v-model:value="modalForm.invoiceContractNo" /></a-form-item>
          <a-form-item label="数量 / QUANTITY"><a-input-number v-model:value="modalForm.quantity" style="width: 100%" /></a-form-item>
          <a-form-item label="毛重 / GROSS WEIGHT"><a-input-number v-model:value="modalForm.grossWeight" style="width: 100%" addon-after="KG" /></a-form-item>
          <a-form-item label="实际到港日 / ATA DATE"><a-input v-model:value="modalForm.ataDate" /></a-form-item>
          <a-form-item label="单位"><a-input v-model:value="modalForm.grossWeightUnit" /></a-form-item>
        </div>
        <a-form-item label="收件方 / TO"><a-input v-model:value="modalForm.toAddress" /></a-form-item>
      </a-form>
    </template>

    <template v-else-if="modalKey === 'an-delete'">
      <div class="tos-confirm">
        <div class="tos-confirm__icon is-danger">!</div>
        <div><strong>确认删除 AN 单？</strong><p>将删除 {{ modalPayload?.anId || '当前 AN 单' }}，删除后不可恢复。</p></div>
      </div>
    </template>

    <template v-else-if="modalKey === 'an-complete'">
      <div class="tos-confirm">
        <div class="tos-confirm__icon">✓</div>
        <div><strong>确认完成任务？</strong><p>{{ modalPayload?.anId }} 完工后将进入已完状态，并同步更新送货记录。</p></div>
      </div>
    </template>

    <template v-else-if="modalKey === 'delivery-task-edit'">
      <a-form layout="vertical">
        <div class="tos-form-grid">
          <a-form-item label="单据编号"><a-input v-model:value="modalForm.orderCode" placeholder="请输入单据编号" /></a-form-item>
          <a-form-item label="单据状态"><a-select v-model:value="modalForm.orderStatus" placeholder="请选择单据状态"><a-select-option value="待送达">待送达</a-select-option><a-select-option value="运输中">运输中</a-select-option><a-select-option value="已签收">已签收</a-select-option></a-select></a-form-item>
          <a-form-item label="供应商"><a-input v-model:value="modalForm.providerShortName" /></a-form-item>
          <a-form-item label="仓库"><a-input v-model:value="modalForm.storageName" /></a-form-item>
          <a-form-item label="货主"><a-input v-model:value="modalForm.consignorName" /></a-form-item>
          <a-form-item label="来源单号"><a-input v-model:value="modalForm.freightOrderCode" /></a-form-item>
        </div>
        <a-form-item label="送货明细">
          <div class="tos-table-wrap">
            <table class="tos-table" style="min-width: 620px">
              <thead><tr><th>商品名称</th><th>规格</th><th>数量</th><th>单位</th><th>备注</th></tr></thead>
              <tbody>
                <tr><td>冷链包装盒</td><td>40 × 30 × 25 cm</td><td>20</td><td>箱</td><td>冷藏运输</td></tr>
                <tr><td>恒温冰袋</td><td>500 ml</td><td>22</td><td>袋</td><td>随货配发</td></tr>
              </tbody>
            </table>
          </div>
        </a-form-item>
      </a-form>
    </template>

    <template v-else-if="modalKey === 'pickup-import'">
      <div class="tos-upload">
        <div>
          <div class="tos-upload__icon">↑</div>
          <strong>点击选择或拖拽导入文件</strong>
          <small>支持 XLSX、CSV，单个文件不超过 10MB</small>
        </div>
      </div>
      <div class="tos-modal-note">导入前请按模板填写提货单号、客户、提货日期和商品数量，系统将自动校验重复单号。</div>
    </template>

    <template v-else-if="modalKey === 'pickup-data-edit'">
      <a-form layout="vertical">
        <div class="tos-form-grid">
          <a-form-item label="出库单号"><a-input v-model:value="modalForm.orderCode" /></a-form-item>
          <a-form-item label="仓库名称"><a-input v-model:value="modalForm.storageName" /></a-form-item>
          <a-form-item label="客户名称"><a-input v-model:value="modalForm.clientShortName" /></a-form-item>
          <a-form-item label="司机电话"><a-input v-model:value="modalForm.driverTel" /></a-form-item>
          <a-form-item label="提货司机"><a-input v-model:value="modalForm.driverName" /></a-form-item>
          <a-form-item label="提货车辆"><a-input v-model:value="modalForm.truckNo" /></a-form-item>
        </div>
        <a-form-item label="提货明细">
          <div class="tos-table-wrap">
            <table class="tos-table" style="min-width: 620px">
              <thead><tr><th>商品编号</th><th>商品名称</th><th>规格</th><th>数量</th><th>单位</th></tr></thead>
              <tbody><tr><td>SKU-26011</td><td>冷链包装盒</td><td>40 × 30 × 25 cm</td><td>20</td><td>箱</td></tr><tr><td>SKU-26028</td><td>恒温冰袋</td><td>500 ml</td><td>8</td><td>袋</td></tr></tbody>
            </table>
          </div>
        </a-form-item>
      </a-form>
    </template>

    <template v-else-if="modalKey === 'pickup-product-selector'">
      <div class="tos-filter-row" style="margin-bottom: 12px">
        <a-input class="tos-search" placeholder="商品名称 / 商品编号" />
        <a-button>搜索</a-button>
      </div>
      <div class="tos-table-wrap">
        <table class="tos-table" style="min-width: 650px">
          <thead><tr><th style="width: 50px"></th><th>商品编号</th><th>商品名称</th><th>规格</th><th>可用库存</th></tr></thead>
          <tbody>
            <tr><td><a-checkbox checked /></td><td>SKU-26011</td><td>冷链包装盒</td><td>40 × 30 × 25 cm</td><td>128</td></tr>
            <tr><td><a-checkbox /></td><td>SKU-26028</td><td>恒温冰袋</td><td>500 ml</td><td>260</td></tr>
            <tr><td><a-checkbox /></td><td>SKU-26035</td><td>防震泡沫板</td><td>60 × 40 cm</td><td>84</td></tr>
          </tbody>
        </table>
      </div>
    </template>

    <template v-else-if="modalKey === 'pickup-stock'">
      <div class="tos-detail-grid">
        <div class="tos-detail-item"><label>商品名称</label><strong>冷链包装盒</strong></div>
        <div class="tos-detail-item"><label>商品编号</label><strong>SKU-26011</strong></div>
        <div class="tos-detail-item"><label>可用库存</label><strong>128 箱</strong></div>
        <div class="tos-detail-item"><label>锁定库存</label><strong>28 箱</strong></div>
      </div>
      <div class="tos-modal-note">库存数据更新于 2026-11-30 13:16，锁定库存将随提货任务确认实时扣减。</div>
    </template>

    <template v-else-if="modalKey === 'pickup-sorting-rule'">
      <a-form layout="vertical">
        <a-form-item label="订单明细分拣方式">
          <a-radio-group v-model:value="modalForm.sortingRule" style="display: grid; gap: 10px">
            <a-radio value="by-product">按商品合并分拣</a-radio>
            <a-radio value="by-order">按订单独立分拣</a-radio>
            <a-radio value="by-batch">按批次优先分拣</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item label="备注"><a-textarea v-model:value="modalForm.description" :rows="3" placeholder="填写分拣规则说明" /></a-form-item>
      </a-form>
    </template>

    <template v-else-if="modalKey === 'pickup-delete'">
      <div class="tos-confirm">
        <div class="tos-confirm__icon is-danger">!</div>
        <div><strong>确认删除这条提货任务？</strong><p>删除后将无法继续查看商品明细和预约信息。</p></div>
      </div>
    </template>

    <template v-else-if="modalKey === 'pickup-tip'">
      <div class="tos-confirm">
        <div class="tos-confirm__icon is-warning">i</div>
        <div><strong>请先完成必要信息</strong><p>提货前请确认车辆、司机和月台信息均已填写，当前任务已满足提交条件。</p></div>
      </div>
    </template>

    <template v-else-if="modalKey === 'pickup-accept'">
      <div class="tos-confirm">
        <div class="tos-confirm__icon">✓</div>
        <div><strong>确认接单？</strong><p>提货单 {{ modalPayload?.wayBillCode || 'SO202611300012' }}，共 {{ modalPayload?.totalQuantityOrder || 28 }} 件。接单后将进入待提货状态。</p></div>
      </div>
    </template>

    <template v-else-if="modalKey === 'pickup-confirm'">
      <div class="tos-confirm">
        <div class="tos-confirm__icon">✓</div>
        <div><strong>确认现场已提货？</strong><p>{{ modalPayload?.wayBillCode || 'SO202611300018' }} · {{ modalPayload?.clientShortName || '广州华贸供应链' }}</p></div>
      </div>
      <div class="tos-detail-grid" style="margin-top: 16px">
        <div class="tos-detail-item"><label>提货车辆</label><strong>{{ modalPayload?.truckNo || '粤B·D8F62' }}</strong></div>
        <div class="tos-detail-item"><label>月台</label><strong>{{ modalPayload?.platformName || 'B-01 月台' }}</strong></div>
        <div class="tos-detail-item"><label>商品数量</label><strong>{{ modalPayload?.totalQuantityOrder || 45 }} 件</strong></div>
        <div class="tos-detail-item"><label>总重量</label><strong>{{ modalPayload?.weight || '1.26 吨' }}</strong></div>
      </div>
    </template>

    <template v-else-if="modalKey === 'pickup-reservation'">
      <a-form layout="vertical">
        <div class="tos-form-grid">
          <a-form-item label="仓库名称"><a-input v-model:value="modalForm.storageName" /></a-form-item>
          <a-form-item label="仓库交接人"><a-input v-model:value="modalForm.handoverPerson" placeholder="请输入交接人" /></a-form-item>
          <a-form-item label="司机名称"><a-input v-model:value="modalForm.driverName" /></a-form-item>
          <a-form-item label="司机电话"><a-input v-model:value="modalForm.driverTel" /></a-form-item>
          <a-form-item label="车牌号"><a-input v-model:value="modalForm.truckNo" /></a-form-item>
          <a-form-item label="预约进厂日期"><a-input v-model:value="modalForm.appointmentDate" /></a-form-item>
          <a-form-item label="月台使用时段" required><a-select v-model:value="modalForm.timeWindow"><a-select-option value="13:30 - 14:00">13:30 - 14:00</a-select-option><a-select-option value="15:00 - 15:30">15:00 - 15:30</a-select-option></a-select></a-form-item>
          <a-form-item label="月台名称" required><a-select v-model:value="modalForm.platformName"><a-select-option value="A-03 月台">A-03 月台</a-select-option><a-select-option value="B-01 月台">B-01 月台</a-select-option></a-select></a-form-item>
        </div>
        <a-form-item label="备注"><a-textarea v-model:value="modalForm.description" :rows="3" placeholder="填写预约说明" /></a-form-item>
      </a-form>
    </template>

    <template v-else-if="modalKey === 'pickup-vehicle'">
      <a-form layout="vertical">
        <div class="tos-form-grid">
          <a-form-item label="司机名称"><a-input v-model:value="modalForm.driverName" /></a-form-item>
          <a-form-item label="司机电话"><a-input v-model:value="modalForm.driverTel" /></a-form-item>
          <a-form-item label="车牌号"><a-input v-model:value="modalForm.truckNo" /></a-form-item>
          <a-form-item label="车辆类型"><a-select v-model:value="modalForm.vehicleType" placeholder="请选择车辆类型"><a-select-option value="厢式货车">厢式货车</a-select-option><a-select-option value="冷链车">冷链车</a-select-option></a-select></a-form-item>
        </div>
      </a-form>
    </template>

    <template v-else-if="modalKey === 'pickup-edit'">
      <div class="tos-detail-grid">
        <div class="tos-detail-item"><label>提货单号</label><strong>{{ modalPayload?.wayBillCode }}</strong></div>
        <div class="tos-detail-item"><label>状态</label><strong>{{ modalPayload?.processResults }}</strong></div>
        <div class="tos-detail-item"><label>往来客户</label><strong>{{ modalPayload?.clientShortName }}</strong></div>
        <div class="tos-detail-item"><label>收货客户</label><strong>{{ modalPayload?.consigneeName }}</strong></div>
        <div class="tos-detail-item" style="grid-column: 1 / -1"><label>收货地址</label><strong>{{ modalPayload?.shippingAddress }}</strong></div>
      </div>
      <h3 class="tos-section-title" style="margin-top: 18px">提货明细</h3>
      <div class="tos-table-wrap">
        <table class="tos-table" style="min-width: 660px">
          <thead><tr><th>商品编号</th><th>商品名称</th><th>规格</th><th>数量</th><th>单位</th></tr></thead>
          <tbody>
            <tr><td>SKU-26011</td><td>冷链包装盒</td><td>40 × 30 × 25 cm</td><td>20</td><td>箱</td></tr>
            <tr><td>SKU-26028</td><td>恒温冰袋</td><td>500 ml</td><td>8</td><td>袋</td></tr>
          </tbody>
        </table>
      </div>
    </template>

    <template v-else-if="modalKey === 'sign-select-order'">
      <div class="tos-table-wrap">
        <table class="tos-table" style="min-width: 680px">
          <thead><tr><th>提货单号</th><th>客户</th><th>预约进场时间</th><th>车辆</th><th>选择</th></tr></thead>
          <tbody>
            <tr v-for="(row, index) in pickupTasks.slice(0, 3)" :key="row.wayBillCode">
              <td class="code">{{ row.wayBillCode }}</td><td>{{ row.clientShortName }}</td><td>{{ row.appointmentTime }}</td><td>{{ row.truckNo }}</td>
              <td><a-radio :checked="index === 0" @change="signForm.orderCode = row.wayBillCode; signForm.entryTime = row.appointmentTime" /></td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="tos-modal-note">当前选择：{{ signForm.orderCode }}，预约进场时间：{{ signForm.entryTime }}</div>
    </template>

    <template v-else-if="modalKey === 'delivery-params'">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px">
        <span class="tos-context">选择需要展示的列表字段</span>
        <a-button size="small" @click="selectAllParameters(true)">全选</a-button>
      </div>
      <a-checkbox-group v-model:value="parameterColumns" style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px">
        <a-checkbox v-for="column in record.parameterColumns" :key="column" :value="column">{{ column }}</a-checkbox>
      </a-checkbox-group>
    </template>

    <template v-else-if="modalKey === 'delivery-data-edit'">
      <a-form layout="vertical">
        <div class="tos-form-grid">
          <a-form-item label="入库单号"><a-input v-model:value="modalForm.orderCode" /></a-form-item>
          <a-form-item label="来源单号"><a-input v-model:value="modalForm.freightOrderCode" /></a-form-item>
          <a-form-item label="货主名称"><a-input v-model:value="modalForm.consignorName" /></a-form-item>
          <a-form-item label="送货司机"><a-input v-model:value="modalForm.driverName" /></a-form-item>
          <a-form-item label="送货车辆"><a-input v-model:value="modalForm.truckNo" /></a-form-item>
          <a-form-item label="经手人"><a-input v-model:value="modalForm.nickName" placeholder="请输入经手人" /></a-form-item>
        </div>
        <a-form-item label="备注"><a-textarea v-model:value="modalForm.description" :rows="3" /></a-form-item>
      </a-form>
    </template>

    <template v-else-if="modalKey === 'delivery-record-detail'">
      <div class="tos-detail-grid">
        <div class="tos-detail-item"><label>入库单号</label><strong>{{ modalPayload?.enterCode }}</strong></div>
        <div class="tos-detail-item"><label>入库日期</label><strong>{{ modalPayload?.applyDate }}</strong></div>
        <div class="tos-detail-item"><label>送货司机</label><strong>{{ modalPayload?.driverName }} · {{ modalPayload?.truckNo }}</strong></div>
        <div class="tos-detail-item"><label>来源单号</label><strong>{{ modalPayload?.sourceCode }}</strong></div>
        <div class="tos-detail-item"><label>货主</label><strong>{{ modalPayload?.consignorName }}</strong></div>
        <div class="tos-detail-item"><label>数量 / 重量</label><strong>{{ modalPayload?.totalEnterQuantity }} 件 / {{ modalPayload?.weight }}</strong></div>
      </div>
      <h3 class="tos-section-title" style="margin-top: 18px">入库明细</h3>
      <div class="tos-table-wrap">
        <table class="tos-table" style="min-width: 640px">
          <thead><tr><th>商品名称</th><th>规格</th><th>数量</th><th>箱号</th></tr></thead>
          <tbody><tr><td>冷链包装盒</td><td>40 × 30 × 25 cm</td><td>20</td><td>LPN-20261130-018</td></tr><tr><td>恒温冰袋</td><td>500 ml</td><td>22</td><td>LPN-20261130-018</td></tr></tbody>
        </table>
      </div>
    </template>

    <template v-else-if="modalKey === 'pickup-record-detail'">
      <div class="tos-detail-grid">
        <div class="tos-detail-item"><label>单据编号</label><strong>{{ modalPayload?.orderCode }}</strong></div>
        <div class="tos-detail-item"><label>状态</label><strong>{{ modalPayload?.processResults }}</strong></div>
        <div class="tos-detail-item"><label>客户</label><strong>{{ modalPayload?.clientShortName }}</strong></div>
        <div class="tos-detail-item"><label>提货车辆</label><strong>{{ modalPayload?.truckNo }}</strong></div>
        <div class="tos-detail-item"><label>提货时间</label><strong>{{ modalPayload?.appointmentTime }}</strong></div>
        <div class="tos-detail-item"><label>合计</label><strong>{{ modalPayload?.totalQuantityOrder }} 件 / {{ modalPayload?.weight }}</strong></div>
      </div>
      <div class="tos-modal-note">{{ modalPayload?.remark }}</div>
    </template>

    <template v-else-if="modalKey === 'feedback-edit'">
      <a-form layout="vertical">
        <a-form-item label="客服类型" required>
          <a-select v-model:value="modalForm.customerType" placeholder="请选择反馈或投诉类型">
            <a-select-option value="配送异常">配送异常</a-select-option>
            <a-select-option value="月台等待">月台等待</a-select-option>
            <a-select-option value="货物破损">货物破损</a-select-option>
            <a-select-option value="服务投诉">服务投诉</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="物流单号"><a-input v-model:value="modalForm.expressCode" placeholder="请输入物流单号" /></a-form-item>
        <a-form-item label="订单号"><a-select v-model:value="modalForm.orderCode" placeholder="请选择关联订单"><a-select-option v-for="row in pickupTasks.slice(0, 3)" :key="row.orderCode" :value="row.orderCode">{{ row.orderCode }}</a-select-option></a-select></a-form-item>
        <a-form-item label="问题描述"><a-textarea v-model:value="modalForm.description" :rows="4" placeholder="请描述现场情况和期望处理方式" /></a-form-item>
      </a-form>
    </template>

    <template v-else-if="modalKey === 'feedback-followup'">
      <div class="tos-timeline">
        <div class="tos-timeline__item"><strong>反馈已登记</strong><p>{{ modalPayload?.customerType }} · {{ modalPayload?.distributionSite }}</p><small>2026-11-30 09:18 · 张三丰</small></div>
        <div class="tos-timeline__item"><strong>客服已受理</strong><p>已联系仓库调度确认现场情况。</p><small>2026-11-30 09:36 · 客服 006</small></div>
        <div class="tos-timeline__item"><strong>协调处理中</strong><p>预计 30 分钟内提供月台调整结果。</p><small>2026-11-30 09:52 · 客服 006</small></div>
      </div>
    </template>

    <template v-else-if="modalKey === 'feedback-handle'">
      <a-form layout="vertical">
        <a-form-item label="处理结果" required>
          <a-select v-model:value="modalForm.resultType"><a-select-option value="协调处理">协调处理</a-select-option><a-select-option value="客户确认">客户确认</a-select-option><a-select-option value="转交仓库">转交仓库</a-select-option><a-select-option value="无需处理">无需处理</a-select-option></a-select>
        </a-form-item>
        <a-form-item label="短信模板">
          <a-select v-model:value="modalForm.smsTemplate"><a-select-option value="异常处理进度通知">异常处理进度通知</a-select-option><a-select-option value="月台调整通知">月台调整通知</a-select-option></a-select>
        </a-form-item>
        <a-form-item label="通知对象">
          <a-checkbox-group v-model:value="modalForm.recipients"><a-checkbox value="司机">司机</a-checkbox><a-checkbox value="货主">货主</a-checkbox><a-checkbox value="收货人">收货人</a-checkbox></a-checkbox-group>
        </a-form-item>
        <a-form-item label="通知方式">
          <a-checkbox-group v-model:value="modalForm.noticeMethods"><a-checkbox value="短信">短信</a-checkbox><a-checkbox value="站内消息">站内消息</a-checkbox></a-checkbox-group>
        </a-form-item>
        <a-form-item label="处理备注"><a-textarea v-model:value="modalForm.description" :rows="3" placeholder="请输入处理说明" /></a-form-item>
      </a-form>
    </template>

    <template v-else-if="modalKey === 'password'">
      <a-form layout="vertical">
        <a-form-item label="原密码" required><a-input-password v-model:value="modalForm.oldPassword" placeholder="请输入原密码" /></a-form-item>
        <a-form-item label="新密码" required><a-input-password v-model:value="modalForm.newPassword" placeholder="至少 6 位" /></a-form-item>
        <a-form-item label="确认新密码" required><a-input-password v-model:value="modalForm.confirmPassword" placeholder="请再次输入新密码" /></a-form-item>
      </a-form>
      <div class="tos-modal-note">建议使用字母、数字和符号组合，并且不要与其他系统共用密码。</div>
    </template>
  </a-modal>
</div>
`,
    })
        .use(antd)
        .mount("#app");
})();
