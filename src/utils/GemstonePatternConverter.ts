import { GemstoneCloudPattern } from '../models/GemstoneCloudModels';
import { GemstonePattern } from '../models/GemstoneModels';

export class GemstonePatternConverter {

  public static toLocal(
    pattern: GemstoneCloudPattern,
  ): GemstonePattern {
    const source = {
      ...pattern.patternData,
      ...pattern.userModifiedPatternData,
    };

    const extraParameters: Record<
      string,
      { value: number } | number
    > = {};

    for (const [key, parameter] of Object.entries(
      source.extraParameters ?? {},
    )) {
      if (key === 'version' && typeof parameter === 'number') {
        extraParameters[key] = parameter;
      } else if (
        typeof parameter === 'object'
        && parameter !== null
        && 'value' in parameter
        && typeof parameter.value === 'number'
      ) {
        extraParameters[key] = { value: parameter.value };
      } else {
        throw new Error(
          `Unexpected Pattern extra parameter: ${key}`,
        );
      }
    }

    const { brightness, speed } = source;
    // These fallbacks match Hub2 readbacks for the named presets.
    const warmWhiteDefault = source.name === 'My True Warm White' ? 0 : undefined;
    const backgroundColor = source.backgroundColor ?? warmWhiteDefault;
    const direction = source.direction
      ?? (source.name === 'My True Warm White 2' ? 0 : warmWhiteDefault);
    if (backgroundColor === undefined || brightness === undefined
      || speed === undefined || direction === undefined) {
      const missing = Object.entries({ backgroundColor, brightness, speed, direction })
        .filter(([, value]) => value === undefined)
        .map(([field]) => field);
      throw new Error(
        `Pattern "${source.name}" is missing required playback fields: ${missing.join(', ')}`,
      );
    }

    return {
      name: source.name,
      animation: source.animation,
      id: source.id,
      referencePatternId:
        pattern.referencePatternId ?? source.referencePatternId,
      backgroundColor,
      brightness,
      speed,
      direction,
      colors: [...source.colors],
      extraParameters,
    };
  }

}
