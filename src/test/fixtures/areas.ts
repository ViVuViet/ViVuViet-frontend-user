import type { AreaResponse } from "@/api/area/api/get-areas";

/* Danh mục có tên trùng ở nhiều cấp để kiểm tra ưu tiên CITY của findArea. */
export const AREAS: AreaResponse[] = [
  { id: "city-hn", parentId: null, code: "HN", name: "Hà Nội", type: "city" },
  {
    id: "province-hn",
    parentId: null,
    code: "HN-P",
    name: "Hà Nội",
    type: "province",
  },
  {
    id: "district-hn",
    parentId: "city-hn",
    code: "HN-D",
    name: "Hà Nội",
    type: "district",
  },
  {
    id: "city-vinh",
    parentId: null,
    code: "NA",
    name: "Vinh",
    type: "city",
  },
  {
    id: "ward-vinh",
    parentId: "city-vinh",
    code: "NA-W",
    name: "Vinh",
    type: "ward",
  },
  {
    id: "city-dn",
    parentId: null,
    code: "DN",
    name: "Đà Nẵng",
    type: "CITY",
  },
];

export function makeArea(overrides: Partial<AreaResponse> = {}): AreaResponse {
  return {
    id: "area-1",
    parentId: null,
    code: "AREA",
    name: "Khu vực",
    type: "city",
    ...overrides,
  };
}