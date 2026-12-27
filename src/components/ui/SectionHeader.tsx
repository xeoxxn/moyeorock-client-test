import { SectionHeader as WdsSectionHeader } from "@wanteddev/wds";
import type { ReactNode } from "react";

// 구역 제목(20 Bold) + 오른쪽 버튼. 구역은 선 대신 여백으로 나누고, 구역 제목은 모든 화면에서 이것 하나를
// 쓴다. 구역 간격은 위 28, 아래 8이다.
interface SectionHeaderProps {
  title: ReactNode;
  trailing?: ReactNode;
}

function SectionHeader({ title, trailing }: SectionHeaderProps) {
  return (
    <WdsSectionHeader
      color="semantic.label.strong"
      headingTag="h2"
      size="medium"
      sx={{
        alignItems: "center",
        paddingBottom: "0.5rem",
        paddingInline: "1.25rem",
        paddingTop: "1.75rem",
      }}
      trailingContent={trailing}
    >
      {title}
    </WdsSectionHeader>
  );
}

export default SectionHeader;
