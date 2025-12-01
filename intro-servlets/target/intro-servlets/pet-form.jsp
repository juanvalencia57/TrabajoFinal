<%@page contentType="text/html" pageEncoding="UTF-8"%>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8"/>
    <title>Registro Mascota</title>
    <link rel="stylesheet" href="assets/css/site.css"/>
</head>
<body>
<div class="container">
    <a class="back" href="grayscale/index.html">&larr; Inicio</a>
    <h1><c:out value="${pet == null ? 'Nueva Mascota' : 'Editar Mascota'}"/></h1>
    <form method="post" action="pets">
        <input type="hidden" name="action" value="${pet == null ? 'create' : 'update'}"/>
        <c:if test="${pet != null}"><input type="hidden" name="id" value="${pet.id}"/></c:if>
        <div>
            <label>Nombre</label>
            <input name="nombre" value="${pet.nombre}" required/>
        </div>
        <div>
            <label>Raza</label>
            <input name="raza" value="${pet.raza}"/>
        </div>
        <div>
            <label>Edad</label>
            <input name="edad" type="number" min="0" value="${pet.edad}"/>
        </div>
        <div>
            <label>Tipo</label>
            <input name="tipo" value="${pet.tipo}"/>
        </div>
        <div>
            <label>Peso (kg)</label>
            <input name="peso" value="${pet.peso}"/>
        </div>
        <div>
            <label>Fecha Ingreso</label>
            <input name="fechaIngreso" type="date" value="${pet.fechaIngreso}"/>
        </div>
        <div>
            <label>Origen</label>
            <input name="origen" value="${pet.origen}"/>
        </div>
        <div>
            <label>Género</label>
            <input name="genero" value="${pet.genero}"/>
        </div>
        <div>
            <label>Precio</label>
            <input name="precio" value="${pet.precio}"/>
        </div>
        <div class="full">
            <label>Información de Salud</label>
            <textarea name="infoSalud" rows="3">${pet.infoSalud}</textarea>
        </div>
        <div class="full">
            <label>Vacunas</label>
            <div>
                <a class="btn" href="vaccines?action=list&petId=${pet.id}">Gestionar vacunas</a>
                <span style="margin-left:.5em;color:#555">(nombre, fecha aplicada, próxima fecha, veterinario, observaciones)</span>
            </div>
        </div>
        <div class="actions">
            <button class="btn" type="submit">Guardar</button>
            <a href="pets?action=list" class="btn secondary" style="text-decoration:none;">Cancelar</a>
        </div>
    </form>
</div>
</body>
</html>
