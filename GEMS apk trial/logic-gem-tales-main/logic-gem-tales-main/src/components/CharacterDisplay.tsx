import { motion } from 'framer-motion';
import { AvatarType, EquippedItems } from '@/types/game';
import { MALE_ACCESSORY_SETS, FEMALE_ACCESSORY_SETS } from '@/lib/accessorySets';

interface CharacterDisplayProps {
  avatar: AvatarType;
  equippedItems: EquippedItems;
  size?: 'small' | 'medium' | 'large';
}

export const CharacterDisplay = ({ avatar, equippedItems, size = 'medium' }: CharacterDisplayProps) => {
  const sizeClasses = {
    small: 'w-32 h-48',
    medium: 'w-48 h-72',
    large: 'w-64 h-96',
  };

  // Check if a custom equipped image should be used
  const accessorySets = avatar === 'male' ? MALE_ACCESSORY_SETS : FEMALE_ACCESSORY_SETS;
  const matchingSet = accessorySets.find((set) => {
    return (
      equippedItems.hat === set.items.hat &&
      equippedItems.cloak === set.items.cloak &&
      equippedItems.weapon === set.items.weapon &&
      equippedItems.accessory === set.items.accessory &&
      equippedItems.robe === set.items.robe
    );
  });

  const characterImage = matchingSet?.equippedImage 
    ? matchingSet.equippedImage
    : avatar === 'male' ? '/male-character.png' : '/female-character.png';

  return (
    <div className={`relative ${sizeClasses[size]} mx-auto flex items-center justify-center`}>
      {/* Base Character - Full Body */}
      <motion.div
        className="relative w-full h-full flex items-center justify-center"
        animate={{
          scale: [1, 1.02, 1],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <img
          src={characterImage}
          alt={avatar === 'male' ? 'Male Character' : 'Female Character'}
          className="w-full h-full object-contain drop-shadow-lg"
        />
      </motion.div>
    </div>
  );
};

