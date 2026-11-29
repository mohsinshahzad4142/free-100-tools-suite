import type { ToolDefinition } from '@/src/types/tool';
import WebpConverterTool from '@/src/tools/image/WebpConverterTool';

export default function PngToWebpTool({ tool }: { tool: ToolDefinition }) {
  return (
    <WebpConverterTool
      tool={tool}
      allowedMimes={['image/png']}
      acceptAttr="image/png,.png"
      dropTitle="Drop a PNG image to convert to WebP"
    />
  );
}
