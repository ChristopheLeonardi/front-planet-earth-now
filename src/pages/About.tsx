import {useState, useEffect} from 'react';
import pageServices from '../services/pages'
import { useLang } from '../context/LangContext';
import RichText from '../components/interface/RichText';
import BodySection from '../components/BodySection';
import Partenaires from '../components/interface/Partenaires';
import EnteteAccueil from '../components/EnteteAccueil';
import CTA from '../components/interface/CTA';
import "./content.css"
import "./about.css"
import SetMetaSEO from '../components/navigation/SetMetaSEO';
import '../components/interface/vignette.css';
import ImageComponent from "../components/interface/ImageComponent";
import TitreH2 from '../components/interface/TitreH2';
import ArrowIcon from '../components/ArrowIcon';

interface Content {
    titre: string;
    sousTitre: string;
    Body_section: any;
    body: any;
    _icons_group: any;
    background_color: string;
    module_picto_collaborateur: string;
    partenariats: any;
    CTA: any;
    background_color_principal:string;
    Partenaires:any;
    End_section:any;
    entete_image:any;
    entete_color:any;
    entete_background_color:any;
    text_position:any;
    body_2:any;
    SEO:any;
    trombinoscope:any;
    conseil_administration:any;

}


const About = ({previewData=false}:any) => {

    const lang = useLang();
    const [content, setContent] = useState<Content | null>(null);

    useEffect(() => {
        if (previewData){
            setContent(previewData)
            return
        } else {
        pageServices
            .getPageContent({"page": "about", "lang": lang[0]})
            .then((res: Content) => { 
                const objRes = {
                    ...res
                }
                setContent(objRes) })
            .catch((error) => { console.error('Error fetching config:', error) });
            }
    }, [lang]);
    /* useEffect(() => {
        setTimeout(() => {
            let details = document.querySelectorAll("details");
            if (details.length > 0) {
                details[0].setAttribute("open", "open");
            }
        }, 100);
    }, []); */
    
    
    return (<>
            {content && content.SEO && (<SetMetaSEO params={{title:content.SEO.metaTitle, description:content.SEO.metaDescription}}/>)}

            { content && (
            <section>
                <article className='page-content entete' >
                    <EnteteAccueil 
                        heading={{titre: content.titre, sousTitre: content.sousTitre}} 
                        image={content.entete_image}
                        params={content.text_position}
                        design={{color: content.entete_color, background_color:content.entete_background_color}}
                        
                    />
                </article>
                {content.body[0].children[0].text != "" && (
                <section className='page-content'style={{ backgroundColor: content.background_color_principal  ? content.background_color_principal : "#ffffff" }}>
                    <article>
                        <RichText ck5_data={content.body_2}/>
                    </article>
                </section>
                )}


                {content.Body_section.length > 0 && content.Body_section.map((element:any) => {
                    return (
                        <BodySection key={element.id} data={element}/>
                    )
                })}
                
                <Partenaires partenariatData={content.Partenaires} />
                
                {console.log(content)}
        {content.trombinoscope &&
        <details className='page-content trombinoscope-container'>

            <summary>
                <ArrowIcon color={"var(--white)"}/>
                {content.trombinoscope && content.trombinoscope.titre_trombinoscope && <TitreH2 titre={content.trombinoscope.titre_trombinoscope} sousTitre={content.trombinoscope.Soustitre_trombinoscope} />}
            </summary>
                {content.trombinoscope && (
                    <section className='trombinoscope page-content'>
                        <article  className='blue-pen '>
                            {/* {content.trombinoscope.titre_trombinoscope && (<div><h2>{content.trombinoscope.titre_trombinoscope}</h2></div>)}
                            {content.trombinoscope.Soustitre_trombinoscope && (<div><p>{content.trombinoscope.Soustitre_trombinoscope}</p></div>)} */}
                            <section className='vignette-container'>
                                {content.trombinoscope.Membre && content.trombinoscope.Membre.map((membre: any) => (
                                    <article key={membre.id} className='vignette spe-about'>
                                        <div className="member-photo">
                                            <ImageComponent imageContent={membre?.photo?.data?.attributes} sizes={["medium", "small", "thumbnail"]} />
                                        </div>
                                        <div className="textes">
                                            <div>
                                                <h3>{membre.Nom} {membre.Prenom}</h3>
                                                <p className="description">{membre.Poste}</p>
                                                <a  href={membre.lien_linkedIn} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer" 
                                                >
                                                    <img className="linkedin-icon" src="/linkedin.svg" alt={`Voir le profil de ${membre.Nom} ${membre.Prenom}`}/>
                                                </a>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </section>


                        </article>
                    </section>
                )}
                </details>
}
{content.conseil_administration &&
<details className='page-content conseil-container'>

            <summary>
                <ArrowIcon color={"var(--white)"}/>
                {content.conseil_administration && content.conseil_administration.titre_trombinoscope && <TitreH2 titre={content.conseil_administration.titre_trombinoscope} sousTitre={content.conseil_administration.Soustitre_trombinoscope} />}
            </summary>
                {content.conseil_administration && (
                    <section className='trombinoscope page-content'>
                        <article  className='blue-pen '>
                            {content.conseil_administration.titre_trombinoscope && (<div><h2>{content.conseil_administration.titre_trombinoscope}</h2></div>)}
                            {content.conseil_administration.Soustitre_trombinoscope && (<div><h3>{content.conseil_administration.Soustitre_trombinoscope}</h3></div>)}
                            <section className='vignette-container'>
                                {content.conseil_administration.Membre && content.conseil_administration.Membre.map((membre: any) => (
                                    <article key={membre.id} className='vignette spe-about'>
                                        <div className="member-photo">
                                            <ImageComponent imageContent={membre?.photo?.data?.attributes} sizes={["medium", "small", "thumbnail"]} />
                                        </div>
                                        <div className={`textes ${membre?.bio ? 'has-bio' : ''}`} >
                                            <div>
                                                <h3>{membre.Nom} {membre.Prenom}</h3>
                                                <p className="description"><b>{membre.Poste}</b></p>
                                                <p className="description">{membre?.bio?.length >= 100 ? membre.bio.substring(0, 97) + '...' : membre.bio}</p>
                                                <a  href={membre.lien_linkedIn} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer" 
                                                >
                                                    <img className="linkedin-icon" src="/linkedin.svg" alt={`Voir le profil de ${membre.Nom} ${membre.Prenom}`}/>
                                                </a>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </section>


                        </article>
                    </section>
                )}
                </details>
}
                {content.End_section && (
                    <section className='page-content'style={{ backgroundColor: content.background_color  ? content.background_color : "#ffffff" }}>
                        <article>
                            {content.End_section.titre && (
                            <div>
                                <h2 style={{ color: content.End_section.title_color  ? content.End_section.title_color : "#1a1a1a"}}
                                    >{content.End_section.titre}</h2>
                            </div>
                            )}
                            {content.End_section.sousTitre && (
                            <div>
                                <h2 style={{ color: content.End_section.title_color  ? content.End_section.title_color : "#1a1a1a"}}
                                    >{content.End_section.sousTitre}</h2>
                            </div>
                            )}
                            {content.End_section.Body_section_2 && (<>
                            
                            <RichText ck5_data={content.End_section.Body_section_2}/>
                            </>)}


                        </article>
                    </section>
                )}
                {content.CTA && (
                    <CTA data={content.CTA}/>
                )}


            </section>

            )}
    </>)
}

export default About