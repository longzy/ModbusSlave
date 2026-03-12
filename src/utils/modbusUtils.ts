
export type DataType = 'Int16' | 'Uint16' | 'Int32' | 'Uint32' | 'Float32';
export type Endianness = 'ABCD' | 'DCBA' | 'BADC' | 'CDAB';

export const parseRegisters = (registers: number[], type: DataType, endian: Endianness = 'ABCD'): any[] => {
  const result: any[] = [];
  const is32Bit = ['Int32', 'Uint32', 'Float32'].includes(type);
  const step = is32Bit ? 2 : 1;

  for (let i = 0; i < registers.length; i += step) {
    if (is32Bit && i + 1 >= registers.length) break;

    const buffer = new ArrayBuffer(is32Bit ? 4 : 2);
    const view = new DataView(buffer);
    const bytes = new Uint8Array(buffer);
    
    if (is32Bit) {
      const r1 = registers[i] & 0xFFFF;
      const r2 = registers[i + 1] & 0xFFFF;
      
      let byteOrder: number[];
      switch (endian) {
        case 'ABCD': byteOrder = [(r1 >> 8) & 0xFF, r1 & 0xFF, (r2 >> 8) & 0xFF, r2 & 0xFF]; break;
        case 'DCBA': byteOrder = [r2 & 0xFF, (r2 >> 8) & 0xFF, r1 & 0xFF, (r1 >> 8) & 0xFF]; break;
        case 'BADC': byteOrder = [r1 & 0xFF, (r1 >> 8) & 0xFF, r2 & 0xFF, (r2 >> 8) & 0xFF]; break;
        case 'CDAB': byteOrder = [(r2 >> 8) & 0xFF, r2 & 0xFF, (r1 >> 8) & 0xFF, r1 & 0xFF]; break;
        default: byteOrder = [(r1 >> 8) & 0xFF, r1 & 0xFF, (r2 >> 8) & 0xFF, r2 & 0xFF];
      }
      byteOrder.forEach((b, idx) => bytes[idx] = b);
      
      if (type === 'Int32') result.push(view.getInt32(0, false));
      else if (type === 'Uint32') result.push(view.getUint32(0, false));
      else if (type === 'Float32') result.push(view.getFloat32(0, false));
    } else {
      const r = registers[i] & 0xFFFF;
      view.setUint16(0, r, false);
      if (type === 'Int16') result.push(view.getInt16(0, false));
      else if (type === 'Uint16') result.push(view.getUint16(0, false));
    }
  }
  return result;
};

export const writeValueToRegisters = (value: number, type: DataType, endian: Endianness = 'ABCD'): number[] => {
  const is32Bit = ['Int32', 'Uint32', 'Float32'].includes(type);
  const buffer = new ArrayBuffer(is32Bit ? 4 : 2);
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  if (is32Bit) {
    if (type === 'Int32') view.setInt32(0, Math.floor(value), false);
    else if (type === 'Uint32') view.setUint32(0, Math.floor(value), false);
    else if (type === 'Float32') view.setFloat32(0, value, false);

    let r1, r2;
    switch (endian) {
      case 'ABCD':
        r1 = (bytes[0] << 8) | bytes[1];
        r2 = (bytes[2] << 8) | bytes[3];
        break;
      case 'DCBA':
        r1 = (bytes[2] << 8) | bytes[3];
        r2 = (bytes[0] << 8) | bytes[1];
        break;
      case 'BADC':
        r1 = (bytes[1] << 8) | bytes[0];
        r2 = (bytes[3] << 8) | bytes[2];
        break;
      case 'CDAB':
        r1 = (bytes[2] << 8) | bytes[3];
        r2 = (bytes[0] << 8) | bytes[1];
        break;
      default:
        r1 = (bytes[0] << 8) | bytes[1];
        r2 = (bytes[2] << 8) | bytes[3];
    }
    return [r1 & 0xFFFF, r2 & 0xFFFF];
  } else {
    if (type === 'Int16') view.setInt16(0, Math.floor(value), false);
    else if (type === 'Uint16') view.setUint16(0, Math.floor(value), false);
    return [(bytes[0] << 8) | bytes[1]];
  }
};
