import { Typography } from "@wanteddev/wds";

// 숫자(브랜드 글꼴 22) + 작은 라벨. 마이페이지의 연속 연습일·코스·통과한 구간.
interface StatProps {
  value: number;
  label: string;
}

function Stat({ label, value }: StatProps) {
  return (
    <div className="flex flex-1 flex-col gap-0.5">
      <span className="font-number text-label-strong text-number">{value}</span>
      <Typography
        as="span"
        color="semantic.label.assistive"
        variant="caption1"
        weight="medium"
      >
        {label}
      </Typography>
    </div>
  );
}

export default Stat;
