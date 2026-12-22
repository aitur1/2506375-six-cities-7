import { useState } from 'react';

export type SortType =
  | 'Popular'
  | 'Price: low to high'
  | 'Price: high to low'
  | 'Top rated first';

interface SortingProps {
  currentSort: SortType;
  onSortChange: (sort: SortType) => void;
}

const sortingOptions: SortType[] = [
  'Popular',
  'Price: low to high',
  'Price: high to low',
  'Top rated first'
];

const Sorting = ({ currentSort, onSortChange }: SortingProps) => {
  const [isOpened, setIsOpened] = useState(false);

  const handleSortClick = (sort: SortType) => {
    onSortChange(sort);
    setIsOpened(false);
  };

  const handleSortingToggle = () => {
    setIsOpened((opened) => !opened);
  };

  const handleSortingOptionClick = (sort: SortType) => {
    handleSortClick(sort);
  };

  return (
    <form className="places__sorting" action="#" method="get">
      <span className="places__sorting-caption">Sort by</span>

      <span
        className="places__sorting-type"
        tabIndex={0}
        onClick={handleSortingToggle}
      >
        {currentSort}

        <svg
          className="places__sorting-arrow"
          width="7"
          height="4"
        >
          <use xlinkHref="#icon-arrow-select" />
        </svg>
      </span>

      <ul
        className={`places__options places__options--custom ${isOpened ? 'places__options--opened' : ''
        }`}
      >
        {sortingOptions.map((option) => (
          <li
            key={option}
            className={`places__option ${currentSort === option ? 'places__option--active' : ''
            }`}
            tabIndex={0}
            onClick={() => handleSortingOptionClick(option)}
          >
            {option}
          </li>
        ))}
      </ul>
    </form>
  );
};

export default Sorting;
