import { Typography } from "@wanteddev/wds";

interface StepTitleProps {
  title: string;
  description: string;
}

/** 연습·연주 화면의 가운데 제목(22) + 설명(13) */
function StepTitle({ description, title }: StepTitleProps) {
  return (
    <div className="flex flex-col items-center gap-0.5 px-5 text-center">
      <Typography
        as="h1"
        color="semantic.label.strong"
        variant="heading1"
        weight="bold"
      >
        {title}
      </Typography>
      <Typography color="semantic.label.alternative" variant="label2">
        {description}
      </Typography>
    </div>
  );
}

export default StepTitle;
