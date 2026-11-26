import { useState, useEffect, useRef } from "react";
import "./tableEvent.css"

const isWellFormatted = (str:string) => {
  const invalidChar = ["", "/"]
  var result = true
  invalidChar.map((char:string) => {
    if (str === char){
      result = false
    }
  })
  return result
}

const EventCard = ({event}:any) => {

  return (
    <div className={`card ${event['Type'].replace(/\s/gm, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()}`}>
      <a className="title" href={event["Lien"]} target="_blank" title="Aller sur la page de l'évènement">
          <div className="divider">
            <div className="date">
              {event["Date début"] && <p className="date-event">{event["Date début"].replace(/\//mg, ".")}</p>}
              {event["Date fin"] && <p className="date-event">{event["Date fin"].replace(/\//mg, ".")}</p>}
            </div>
            <div className="title">
            <p className={`type-event `}>{event["Type"] && isWellFormatted(event["Type"])  && (`${event["Type"]}`)}</p> 
            <h3>
              {event["Evènement"]}
            </h3>  

            </div>
            <div className="region">
            <p className="region-event">{event["Région"] && isWellFormatted(event["Région"]) && (`${event["Région"]} `)}</p>
            <p className="ville-event">{event["Ville"] && isWellFormatted(event["Ville"]) && (`${event["Ville"]} `)}</p>
            </div>

          </div>

      
      </a>
    </div>
  )
}

const formatOptionID = (str:string) => { return str.replace(" ", "").toLowerCase() }

const Dropdown = ({ data, selectedFilters, setSelectedFilters, filterData }: any) => {
  const [isOpen, setIsOpen] = useState(false);
  const [buttonWidth, setButtonWidth] = useState(0);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const toggleMenu = () => setIsOpen((prev) => !prev);

  // Option actuellement sélectionnée (ou undefined si "all" / aucune)
  const selectedId = selectedFilters[data.type];
  const selectedOption = data.options.find(
    (option: string) => formatOptionID(option) === selectedId
  );

  // Dérivé à chaque rendu → toujours synchronisé avec la locale
  const buttonLabel = selectedOption ?? data.name;

  const selectOption = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setSelectedFilters({
      ...selectedFilters,
      [data.type]: e.currentTarget.getAttribute("data-type"),
    });
    setIsOpen(false);
  };

  // Largeur de la liste = largeur du bouton
  const updateButtonWidth = () => {
    if (buttonRef.current) {
      setButtonWidth(buttonRef.current.offsetWidth);
    }
  };

  useEffect(() => {
    updateButtonWidth();
    window.addEventListener("resize", updateButtonWidth);
    return () => window.removeEventListener("resize", updateButtonWidth);
  }, []);

  // Recalcule la largeur quand le label change (changement de locale ou de sélection)
  useEffect(() => {
    updateButtonWidth();
  }, [buttonLabel]);

  return (
    <div className="dropdown-container">
      <button
        ref={buttonRef}
        id={data.type}
        role="combobox"
        className={`dropdown ${isOpen ? "toggle" : ""}`}
        onClick={toggleMenu}
        data-type={data.type}
        aria-controls={`listbox-${data.type}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        tabIndex={0}
      >
        {buttonLabel}
      </button>

      <ul
        id={`listbox-${data.type}`}
        role="listbox"
        className={`listbox ${isOpen ? "toggle" : ""}`}
        style={{ width: buttonWidth + "px" }}
      >
        <li role="option">
          <button
            id={`all-${data.type}`}
            data-type="all"
            onClick={selectOption}
          >
            {filterData.resetFilterLabel}
          </button>
        </li>

        {data.options.map((option: string) => (
          <li key={formatOptionID(option)} role="option">
            <button
              id={formatOptionID(option)}
              data-type={formatOptionID(option)}
              onClick={selectOption}
            >
              {option}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

const Filters = ({events, selectedFilters, setSelectedFilters, penPresent, setPenPresent, filterData}:any) => {

  const lieux = [...new Set(events.filter((event:any) => ((event["Région"] !== undefined) && (event["Région"] !== ""))).map((event:any) => event["Région"]))]
  return (
    <div className="filters-container">

      <div className="filter">
        <h3>{filterData.titreZoneGeo}</h3>
        <Dropdown 
          data={{ name:`${filterData.allRegionPlaceholder}`, options:lieux, type:"lieu" }} 
          selectedFilters={selectedFilters} 
          setSelectedFilters={setSelectedFilters}
          filterData={filterData}
        />
      </div>

      <div className="filter checkbox">
      <label className="container">
        {filterData.seulementPENoption}
        <input
          type="checkbox"
          checked={penPresent}
          onChange={(e) => setPenPresent?.(e.target.checked)}
        />
        <span className="checkmark"></span>
      </label>
    </div>
    </div>
  )
}


const filterContent = (content: any, filters: any, penPresent: boolean) => {
  return content.filter((event: any) => {
    const isPenPresent = !penPresent || event["PEN présent"]?.toLowerCase().trim() === "oui";

    const matchesType = filters.type === "all" || formatOptionID(event.Type) === filters.type;
    const matchesLieu = filters.lieu === "all" || formatOptionID(event["Région"]) === filters.lieu;

    const lowerCaseSearchText = filters.plaintext.toLowerCase();
    const matchesPlaintext = filters.plaintext === "" ||
      Object.values(event).some(value =>
        value && value.toString().toLowerCase().includes(lowerCaseSearchText)
      );

    return isPenPresent && matchesType && matchesLieu && matchesPlaintext;
  });
};

const TableEvent = ({ content, filterData }: any) => {

  const [sortedContent, setSortedContent] = useState([])
  const [events, setEvents] = useState([])
  const [penPresent, setPenPresent] = useState(false) // Ajoutez ce state

  useEffect(() => {
    if (!content) return;
    const cleaned:any = [...new Set(content.filter((event:any) => ((event["Date début"] !== undefined) && (event["Date début"] !== ""))))]
    setSortedContent(cleaned);
  }, [content]);

  useEffect(() => {
    setEvents(sortedContent);
  }, [sortedContent]);

  const initialFilters = {
    type: "all",
    date: "all",
    lieu: "all",
    plaintext: "",
    penPresent: false, // Ajoutez cette propriété pour le filtrage PEN présent
  }

  const [selectedFilters, setSelectedFilters] = useState(initialFilters)
useEffect(() => {
  if (!sortedContent.length) return;

  const filteredContent = filterContent(sortedContent, selectedFilters, penPresent);
  setEvents(filteredContent);
}, [selectedFilters, sortedContent, penPresent]);

  return (
    <section className="event-container">
      {events && (
        <Filters
          events={sortedContent}
          selectedFilters={selectedFilters}
          setSelectedFilters={setSelectedFilters}
          penPresent={penPresent}       
          setPenPresent={setPenPresent}
          filterData={filterData} 
        />
      )}
      <div className="legend-type">
        {filterData.categories && filterData.categories.map((category:any, index:number) => {
          return (
              <p key={index} className={`${category.title.replace(/\s/gm, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()}`}>{category.title}</p>
          )
        })}
     </div>
      <div className={`events ${events.length === 1 ? "single" : ""}`}>
        {events && events.map((event:any, index:number) => {
          if (event["Evènement"] === "") {
            return null;
          }
          return <EventCard event={event} key={index} />;
        })}
      </div>
    </section>
  )
}

export default TableEvent