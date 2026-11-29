import type { ToolDefinition } from '@/src/types/tool';
import WebpConverterTool from '@/src/tools/image/WebpConverterTool';

export default function JpgToWebpTool({ tool }: { tool: ToolDefinition }) {
  return (
    <WebpConverterTool
      tool={tool}
      allowedMimes={['image/jpeg']}
      acceptAttr="image/jpeg,image/jpg,.jpg,.jpeg"
      dropTitle="Drop a JPG / JPEG image to convert to WebP"
    />
  );
}
