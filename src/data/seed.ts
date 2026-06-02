import type { Project, Stage, StatusKey, Task } from '../types';

let _tid = 0;
const t = (
  name: string,
  status: StatusKey,
  remark = '',
  completionDate?: string,
  leadTimeDays?: number,
): Task => ({
  id: 't' + ++_tid,
  name,
  status,
  remark,
  completionDate,
  leadTimeDays,
});

// Stages are declared as top-level consts (not inlined into the project object)
// so each `{...}` literal stays well under the geometry gate's 60-line cap.
const p1Stages: Stage[] = [
  {
    name: '內部測試（初審）',
    tasks: [
      t('廠商資料提供（廠商資料 / 說明書 / 產品規格）', 'received', '廠商於 5/28 已配齊規格書與初版說明書。', '2026-05-28', 2),
      t('初審預計完成時間', 'active', '樣機初審進行中，預計 3 天後完成基本功能測試。'),
    ],
  },
  {
    name: '認證樣機提供認證',
    tasks: [
      t('EMC 樣機提供日期', 'done', '已於 3 天前送件至實驗室。', '2026-05-30', 3),
      t('EMC 測試狀況追蹤', 'followup', '今日需致電實驗室確認排程狀況。'),
      t('CDF 清單', 'notstarted', '等待測試結果。'),
      t('訂單作業', 'notstarted', ''),
      t('安規樣機提供日期', 'notstarted', ''),
      t('安規測試狀況追蹤', 'notstarted', ''),
    ],
  },
  {
    name: '色彩計畫 & 行銷',
    tasks: [
      t('本體顏色搭配', 'notstarted', ''),
      t('外包裝設計', 'notstarted', ''),
      t('陳列設計', 'notstarted', ''),
      t('EDM', 'notstarted', ''),
      t('影片：使用影片 / 行銷影片', 'notstarted', ''),
      t('KOL 開箱', 'notstarted', ''),
    ],
  },
  {
    name: '通路確認',
    tasks: [
      t('通路規劃 & 損益分析', 'notstarted', ''),
      t('樣機提供', 'notstarted', ''),
      t('客戶確認：鋪貨點數 / 銷售預估', 'notstarted', ''),
    ],
  },
];

const p2Stages: Stage[] = [
  {
    name: '內部測試（初審）',
    tasks: [
      t('規格書確認簽核', 'active', '規格書第二版審查中，待主管 6/4 簽核。'),
      t('廠商樣機提供日期', 'received', '首批工程樣機 2 台已到貨。', '2026-06-01', 4),
    ],
  },
  {
    name: '認證樣機提供認證',
    tasks: [
      t('EMC 樣機提供日期', 'followup', '需向廠商催認證樣機交期。'),
      t('安規文件備齊', 'notstarted', ''),
    ],
  },
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'p1',
    name: '聲寶開飲機 冰溫熱',
    tag: '趣氪',
    owner: '陳采購',
    code: 'KX-2406',
    accent: '#2563eb',
    stages: p1Stages,
  },
  {
    id: 'p2',
    name: '全新微波爐 開發專案',
    tag: '聲寶',
    owner: '林采購',
    code: 'MW-2407',
    accent: '#7c3aed',
    stages: p2Stages,
  },
];

/** Standard two-stage template applied to brand-new projects. */
export function newProjectStages(): Stage[] {
  return [
    {
      name: '內部測試（初審）',
      tasks: [
        t('廠商資料提供（規格 / 說明書）', 'notstarted', ''),
        t('規格書確認簽核', 'notstarted', ''),
      ],
    },
    { name: '認證樣機提供認證', tasks: [t('EMC 樣機提供日期', 'notstarted', '')] },
  ];
}
