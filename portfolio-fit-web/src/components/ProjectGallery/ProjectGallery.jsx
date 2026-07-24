import './ProjectGallery.css';

function ProjectGallery({ imagens = [] }) {

    return (

        <section className="project-gallery">

            {imagens.map((imagem) => (

                <img
                    key={imagem.id}
                    src={imagem.url}
                    alt=""
                />

            ))}

        </section>

    );

}

export default ProjectGallery;