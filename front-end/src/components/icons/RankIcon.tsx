import { Rank } from '@/types/Match';
import React from 'react';


interface IconProps {
  rank?:Rank;
  height?: number;
  width?: number;
  className?: string;
}


const Unranked: React.FC<IconProps> = ({ height = 166, width = 142, className = '' }) => (
  <div className={`${className} filter rank-drop-shadow`}>
    <svg width={width} height={height} viewBox="0 0 142 166" fill="none" xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink">
      <rect width="142" height="166" fill="url(#pattern0_302_254)" />
      <defs>
        <pattern id="pattern0_302_254" patternContentUnits="objectBoundingBox" width="1" height="1">
          <use xlinkHref="#image0_302_254" transform="matrix(0.0687655 0 0 0.0588235 -0.0157415 0)" />
        </pattern>
        <image id="image0_302_254" width="15" height="17" xlinkHref="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA8AAAARCAMAAAA11AaTAAAAAXNSR0IB2cksfwAAAAlwSFlzAAALEwAACxMBAJqcGAAAADxQTFRFAAAAAAAAWV5RQkhNx8fH2tnKy8q6ZW52d351OTk7UlFCaWhrqKio7Ozs6+raVlVRXWJge4ODz87I3t7YsFLXqwAAABR0Uk5TAP////////////////////////+64WOpAAAAfklEQVR4nFWP2woDIQxEk1RkWyj7/58pFOoW6zSTjbD1QXNyc0aFR3lhRboYwWqifIYArFn5gr3FPkDwqOzrlXxibGAi2dRHFptj3zwxgx9Dbv3+3qaU17Ve5LjOF1eBtvZX6iTn//VEpL6nlw3BoX93O1Ma0t9Ofy39/fn/Abz1RBnNk19/AAAAAElFTkSuQmCC" />
      </defs>
    </svg>
  </div>
);

 const BronzeIcon: React.FC<IconProps> = ({ height = 90, width = 90, className = '' }) => (
  <div className={className}>
    <svg width={width} height={height} viewBox="0 0 159 163" fill="none" xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink">
      <rect width="159" height="163" fill="url(#pattern0_302_249)" />
      <defs>
      <pattern id="pattern0_302_249" patternContentUnits="objectBoundingBox" width="1" height="1">
      <use xlinkHref="#image0_302_249" transform="matrix(0.0603034 0 0 0.0588235 -0.0125786 0)"/>
      </pattern>
      <image id="image0_302_249" width="17" height="17" xlinkHref="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABEAAAARCAMAAAAMs7fIAAAAAXNSR0IB2cksfwAAAAlwSFlzAAALEwAACxMBAJqcGAAAAEtQTFRFAAAAAAAAU15YOkhVdGZWy8q62tnKYVJSnGZmpYaArpJ+vbSzuqqq19bWvbSyspeMV2Jn7Ozsu6ys7u7peGtlx8fHz87I2dnZ3t7YrKiBTgAAABl0Uk5TAP///////////////////////////////zBTSd0AAACJSURBVHicddDRCsIwDAXQ3JrOMdAH8f8/UdiQUVxdvG3asRcDfchJmtJAGJAW5gnOYiUNFlDNbOcBgmi21hNIFM0S/WoiuUQOYxmSTqLANgjeFFbvS5w2zbvi8p2tvF662ANonk26yLReD2kkY4Umj1eR4dPFqcE/IT0FqUL/NsJNHI5FwJfD+AHh9EEW0VjdrwAAAABJRU5ErkJggg=="/>
      </defs>
    </svg>
  </div>
);

 const DiamondIcon: React.FC<IconProps> = ({ height = 90, width = 90, className = '' }) => (
  <div className={className}>
    <svg width={width} height={height} viewBox="0 0 160 165" fill="none" xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink">
      <rect width="160" height="165" fill="url(#pattern0_302_252"/>
      <defs>
        <pattern id="pattern0_302_252" patternContentUnits="objectBoundingBox" width="1" height="1">
          <use xlinkHref="#image0_302_252" transform="matrix(0.0606618 0 0 0.0588235 -0.015625 0)"/>
        </pattern>
        <image id="image0_302_252" width="17" height="17" xlinkHref="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABEAAAARCAMAAAAMs7fIAAAAAXNSR0IB2cksfwAAAAlwSFlzAAALEwAACxMBAJqcGAAAAD9QTFRFAAAAAAAAVl5VPkhRy8q63t7OdWOGx8fHhXWDlGfnn3jVsZbjxLbhi4a83t7e7Ozs6+raWmJkiXmRz87I4uLdcw6uHgAAABV0Uk5TAP//////////////////////////ULD6LwAAAH9JREFUeJxFz0sOwzAIBNCBWDSLKvc/phV1EfUDAQOqF9h6skcewloUw/5HarESYmPfTWG2hHijT9zh8XaigF9niFOLgK6SAiazpBRhF3VKeb4gW4heOM7O2UM8y2ZL5OheUgQkoAVHfL7EaXxDWKd1L4wHxHu1BK1ns7v3zHI3v6ZJFWfVvO4AAAAASUVORK5CYII=="/>
      </defs>
    </svg>
  </div>
);

 const GoldIcon: React.FC<IconProps> = ({ height = 90, width = 90, className = '' }) => (
  <div className={className}>
    <svg width={width} height={height} viewBox="0 0 160 162" fill="none" xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink">
      <rect width="160" height="162" fill="url(#pattern0_302_251"/>
      <defs>
        <pattern id="pattern0_302_251" patternContentUnits="objectBoundingBox" width="1" height="1">
          <use xlinkHref="#image0_302_251" transform="matrix(0.0595588 0 0 0.0588235 -0.00625 0)"/>
        </pattern>
        <image id="image0_302_251" width="17" height="17" xlinkHref="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABEAAAARCAMAAAAMs7fIAAAAAXNSR0IB2cksfwAAAAlwSFlzAAALEwAACxMBAJqcGAAAADxQTFRFAAAAAAAAVV5WPUhSy8q63t7Ox8fHoHIZ1Jch/rYnqYEl6aw93t7e6smN7Ozs6+raWWJlrYY0z87I4uLdKW9fHQAAABR0Uk5TAP////////////////////////+64WOpAAAAkUlEQVR4nEWQ2w7DIAxDbS4q01Tt/z+Th0lFKmQJyVS/+WBMCKEiQhKGD5EgyZmsIEx57jySoU3KjUoMtGsTJpS72tFolzYxIpmyPESP5CRca4eUvL+oRVsxB052xiXP4CNOKqA9kzgYBKg2TtNJlNhbMGYe0mVPiIx5ImGhi/9LzevARIf8F6HsdP+shr4c1Q/ES0YX7YmzQwAAAABJRU5ErkJggg=="/>
      </defs>
    </svg>
  </div>
);

 const PlatIcon: React.FC<IconProps> = ({ height = 90, width = 90, className = '' }) => (
  <div className={className}>
    <svg width={width} height={height} viewBox="0 0 159 165" fill="none" xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink">
      <rect width="159" height="165" fill="url(#pattern0_302_253"/>
      <defs>
        <pattern id="pattern0_302_253" patternContentUnits="objectBoundingBox" width="1" height="1">
          <use xlinkHref="#image0_302_253" transform="matrix(0.0610433 0 0 0.0588235 -0.0188679 0)"/>
        </pattern>
        <image id="image0_302_253" width="17" height="17" xlinkHref="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABEAAAARCAMAAAAMs7fIAAAAAXNSR0IB2cksfwAAAAlwSFlzAAALEwAACxMBAJqcGAAAADxQTFRFAAAAAAAAVl5VPkhR3t7Ox8fHy8q6H5yoOGxyUXxyZrS8o8nNlMTI3t7e7Ozs6+raWmJkVYGAz87I4uLdxC7l+AAAABR0Uk5TAP////////////////////////+64WOpAAAAgklEQVR4nFXQ2w7CIBAE0BmC1sY0+v9/yYOpBmXdYW2LJFxyMoFdiD6oxY4jGGK7MGlvQQxIzZDfnUJSQ65OP/HIqWagTi+FGICJ9kQniSDRmsjFI9cHLpIVC1HGzBm0YsM9Akj2t+YOQz2zl1lsqHnxiU1Ed+DTYev9prUcvf/9zxfrmkQTfdtobQAAAABJRU5ErkJggg=="/>
      </defs>
    </svg>
  </div>
);

 const RadiantIcon: React.FC<IconProps> = ({ height = 90, width = 90, className = '' }) => (
  <div className={className}>
    <svg width={width} height={height} viewBox="0 0 123 163" fill="none" xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink">
      <rect width="123" height="163" fill="url(#pattern0_02_256"/>
      <defs>
        <pattern id="pattern0_302_256" patternContentUnits="objectBoundingBox" width="1" height="1">
          <use xlinkHref="#image0_302_256" transform="matrix(0.0779531 0 0 0.0588235 -0.00669536 0)"/>
        </pattern>
        <image id="image0_302_256" width="13" height="17" xlinkHref="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA0AAAARBAMAAAD00TuvAAAAAXNSR0IB2cksfwAAAAlwSFlzAAALEwAACxMBAJqcGAAAACpQTFRFAAAAAAAA8/HhVl5V3t7ePkhR3t7O9fT08bQd/tg4WmJkycnJ/tIe8r43y6zSRwAAAA50Uk5TAP////////////////9XStsUAAAAhUlEQVR4nGNkYGAQ+MDAwAhECvfBtJDCvQ9AmtHlnd58IC3iKHf41gdGxhCGfw/+nWcUdTC4YLfgLpBvfNGRPZ5R+lex48XGr4zS05Y3npAKZRSfBaTFIhnFl8RPKJwDpFPMElbtmckonuCSMOcAiGZZEPOrn5GxjGEWw/8PjAyCQJKBAQD29S2CwD4SsgAAAABJRU5ErkJggg=="/>
      </defs>
    </svg>
  </div>
);

 const SilverIcon: React.FC<IconProps> = ({ height = 90, width = 90, className = '' }) => (
  <div className={className}>
    <svg width={width} height={height} viewBox="0 0 160 163" fill="none" xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink">
      <rect width="160" height="163" fill="url(#pattern0_02_255"/>
      <defs>
        <pattern id="pattern0_302_255" patternContentUnits="objectBoundingBox" width="1" height="1">
          <use xlinkHref="#image0_302_255" transform="matrix(0.0599265 0 0 0.0588235 -0.009375 0)"/>
        </pattern>
        <image id="image0_302_255" width="17" height="17" xlinkHref="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABEAAAARBAMAAADJQ1rJAAAAAXNSR0IB2cksfwAAAAlwSFlzAAALEwAACxMBAJqcGAAAAC1QTFRFAAAAAAAAWV5R3t7OQkhN3t7el5eXqKiooqGRzs7O7Ozs7u7pXWJg1dXVpqWfSt8TJwAAAA90Uk5TAP//////////////////5Y2epgAAAIdJREFUeJxjZGBgYBR4DyKBWEjg3Qcwi1FR4P19MEtE/8F/oCAjA6OzwDmQICODiNE/vW2/3n1gZHRWeBzQnTD/PiNQyFThJlCQUWTCYr6ATadnhYDELB/IB/1zAasTKFW4ag/WawEU+gAyL0HjA6s92A7zBkaXD2B7T4OEwG6R2eACcQvUfQBGRzJCy44o4gAAAABJRU5ErkJggg=="/>
      </defs>
    </svg>
  </div>
);




const RankIcon: React.FC<IconProps> = ({ rank, height = 90, width = 90, className = '' }) => {
  const icons: Record<Rank, React.FC<IconProps>> = {
    bronze: BronzeIcon,
    silver: SilverIcon,
    gold: GoldIcon,
    platinum: PlatIcon,
    diamond: DiamondIcon,
    radiant: RadiantIcon,
    unranked: Unranked,
  };
  const IconComponent = icons[(rank?.toLowerCase() as Rank)??'unranked'];
  return IconComponent ? <IconComponent height={height} width={width} className={className} /> : null;
};


export default RankIcon;